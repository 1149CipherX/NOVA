#!/usr/bin/env node
/**
 * Build, align, sign and verify a Glasiar APK release from the prior APK.
 *
 * The release line defaults to keeping the native payload (resources.arsc,
 * classes.dex, classes2.dex, res/, other assets) byte-identical and replaces
 * only:
 *   - AndroidManifest.xml (compiled by apktool after bumping apktool.yml)
 *   - assets/index.html (from dist/)
 *   - assets/sw.js (from dist/, only when its bytes changed)
 *   - classes2.dex (only when --native-dex is supplied and differs)
 *
 * Optional native extension for new helper/widget code:
 *   - --native-java DIR compiles every .java under DIR (`javac -source 8
 *     -target 8` + `d8 --min-api 26`, default SDK android-35 android.jar) into
 *     classes2.dex.
 *   - --native-overlay DIR merges overlay res/ and smali/ into the decoded tree
 *     and inserts manifest-components.xml before </application>. When active,
 *     AndroidManifest.xml, resources.arsc, classes.dex and the newly added res/
 *     entries are taken from the apktool rebuild (hash-verified against it).
 *     Overlay mipmap-* directories also replace the prior APK's existing
 *     res/mipmap-* entries from the rebuild (used for transparent launcher icons),
 *     while every untouched entry still comes from the prior APK.
 *
 * The keystore password is read from an environment variable and is passed to
 * apksigner as `env:NAME`, so it never appears in argv, logs or the repo.
 *
 * Example:
 *   npm run appmint:build
 *   $env:NOVA_KEYSTORE_PASS = '…'
 *   npm run apk:release -- --version-code 1151015 --version-name "11.50.1012 Glasiar" `
 *     --native-overlay native/glasiar-shell --native-java native/glasiar-shell/java
 *
 * See AGENTS.md section 6 for the full toolchain and release rules.
 */
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(scriptDir, '..');
const projectRoot = path.resolve(repoRoot, '..');
const packScript = path.join(scriptDir, 'apk-pack.py');
const DEFAULT_CERT_SHA256 = 'f5bb53f9f5e73a11e177dab09456adc3b228d9e9b32e8d5bf2553bfbc3e8f98a';
const LAUNCHER_ICON_CHECK = `
import io, json, sys, zipfile
from PIL import Image
apk = sys.argv[1]
z = zipfile.ZipFile(apk)
failures = []
checked = 0
for name in sorted(z.namelist()):
    if not (name.startswith('res/mipmap-') and (name.endswith('.png') or name.endswith('.webp'))):
        continue
    checked += 1
    try:
        im = Image.open(io.BytesIO(z.read(name)))
        if name.endswith('ic_nova_nstar.png'):
            continue
        if im.mode != 'RGBA':
            failures.append(name + ': mode ' + im.mode)
            continue
        a = im.getchannel('A')
        hist = a.histogram()
        total = im.width * im.height
        transparent = sum(hist[:16]) / total
        if transparent < 0.5:
            failures.append(name + ': transparent fraction %.3f' % transparent)
        w, h = im.size
        if any(a.getpixel(p) > 8 for p in ((0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1))):
            failures.append(name + ': opaque corner')
    except Exception as exc:
        failures.append(name + ': ' + repr(exc))
print(json.dumps({'checked': checked, 'failures': failures}))
`;

const KNOWN_FLAGS = new Set(['force', 'keep-temp', 'verbose', 'help']);
const KNOWN_OPTIONS = new Set([
  'version-code', 'version-name', 'prior', 'out', 'keystore', 'alias',
  'pass-env', 'key-pass-env', 'apktool', 'build-tools', 'python', 'dist',
  'native-dex', 'native-overlay', 'native-java', 'android-jar',
]);

function usage() {
  console.log(`Usage: node scripts/apk-release.mjs --version-code N --version-name "11.50.10NN Glasiar" [options]

Required:
  --version-code N        New Android versionCode (must be greater than the prior APK)
  --version-name NAME     New versionName, e.g. "11.50.1010 Glasiar"

Options:
  --prior PATH            Prior release APK (default: latest lower NOVA_11.50.*_Glasiar.apk)
  --out PATH              Output APK (default: ../NOVA_<versionName>.apk)
  --keystore PATH         Signing keystore (default: ../nova-release.jks)
  --alias NAME            Key alias (default: nova-release)
  --pass-env NAME         Env var holding the keystore password (default: NOVA_KEYSTORE_PASS)
  --key-pass-env NAME     Optional env var holding the key password
  --apktool PATH          apktool.jar (default: NOVA_APKTOOL_JAR or temp nova_tools)
  --build-tools PATH      Android build-tools directory (default: SDK build-tools)
  --python PATH           Python 3 executable (default: NOVA_PYTHON, python or py -3)
  --dist PATH             Built dist directory (default: ./dist)
  --native-dex PATH       Optional rebuilt classes2.dex to inject
  --native-java DIR       Compile every .java under DIR (javac 8 + d8) into classes2.dex
  --native-overlay DIR    Overlay res/, smali/ and manifest-components.xml into the decoded tree
  --android-jar PATH      android.jar used for --native-java (default: SDK platform android-35+)
  --force                 Allow replacing an existing output APK
  --keep-temp             Keep the temporary work directory
  --verbose               Print tool output
  --help                  Show this help

Environment:
  NOVA_KEYSTORE_PASS      Required keystore password (never committed)
  NOVA_KEYSTORE_KEY_PASS  Optional separate key password
  NOVA_EXPECTED_CERT_SHA256  Optional expected certificate SHA-256 override
`);
}

function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i += 1) {
    const raw = argv[i];
    if (!raw.startsWith('--')) throw new Error(`Unexpected argument: ${raw}`);
    const eq = raw.indexOf('=');
    let key;
    let value;
    if (eq !== -1) {
      key = raw.slice(2, eq);
      value = raw.slice(eq + 1);
    } else {
      key = raw.slice(2);
      const next = argv[i + 1];
      if (next !== undefined && !next.startsWith('--')) {
        value = next;
        i += 1;
      } else {
        value = true;
      }
    }
    if (!KNOWN_FLAGS.has(key) && !KNOWN_OPTIONS.has(key)) {
      throw new Error(`Unknown option: --${key}`);
    }
    if (value === true && KNOWN_OPTIONS.has(key)) {
      throw new Error(`--${key} requires a value`);
    }
    out[key] = value;
  }
  return out;
}

function resolvePath(value, base = process.cwd()) {
  if (typeof value !== 'string' || !value) throw new Error(`Invalid path: ${value}`);
  return path.isAbsolute(value) ? path.normalize(value) : path.resolve(base, value);
}

function firstExisting(paths) {
  return paths.find(candidate => candidate && fs.existsSync(candidate));
}

function sha256File(file) {
  return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
}

function quoteArg(value) {
  return /\s/.test(value) ? `"${value}"` : value;
}

function run(cmd, args, { cwd, quiet = false, allowFailure = false, verbose = false } = {}) {
  const printable = [cmd, ...args].map(quoteArg).join(' ');
  if (!quiet) console.log(`$ ${printable}`);
  const result = spawnSync(cmd, args, {
    cwd,
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
    windowsHide: true,
  });
  if (result.error) {
    throw new Error(`Could not run ${cmd}: ${result.error.message}`);
  }
  if (result.status !== 0 && !allowFailure) {
    throw new Error(
      `Command failed (exit ${result.status}): ${printable}\n` +
      `${result.stdout || ''}${result.stderr || ''}`,
    );
  }
  if (verbose && (result.stdout || result.stderr)) {
    process.stdout.write(result.stdout || '');
    process.stderr.write(result.stderr || '');
  }
  return result;
}

function findJava(explicit) {
  const candidates = [
    explicit,
    process.env.JAVA_HOME ? path.join(process.env.JAVA_HOME, 'bin', 'java.exe') : null,
    process.env.JAVA_HOME ? path.join(process.env.JAVA_HOME, 'bin', 'java') : null,
    'java',
  ].filter(Boolean);
  for (const candidate of candidates) {
    const result = spawnSync(candidate, ['-version'], { encoding: 'utf8', windowsHide: true });
    if (!result.error && result.status === 0) return candidate;
  }
  throw new Error('Java 17+ not found. Set JAVA_HOME or put java on PATH.');
}

function findApktool(explicit) {
  const candidates = [
    explicit,
    process.env.NOVA_APKTOOL_JAR,
    path.join(projectRoot, 'apktool.jar'),
    path.join(repoRoot, 'apktool.jar'),
    path.join(projectRoot, 'nova_tools', 'apktool.jar'),
    path.join(repoRoot, 'nova_tools', 'apktool.jar'),
    path.join(os.tmpdir(), 'opencode', 'nova_tools', 'apktool.jar'),
    process.env.TEMP ? path.join(process.env.TEMP, 'opencode', 'nova_tools', 'apktool.jar') : null,
  ].filter(Boolean);
  const found = firstExisting(candidates);
  if (!found) {
    throw new Error(
      'apktool.jar not found. Pass --apktool PATH or set NOVA_APKTOOL_JAR.',
    );
  }
  return path.resolve(found);
}

function versionParts(name) {
  return name.split('.').map(part => Number(part.replace(/\D/g, '')) || 0);
}

function compareBuildTools(a, b) {
  const left = versionParts(a);
  const right = versionParts(b);
  for (let i = 0; i < Math.max(left.length, right.length); i += 1) {
    const diff = (right[i] || 0) - (left[i] || 0);
    if (diff) return diff;
  }
  return b.localeCompare(a);
}

function findBuildTools(explicit) {
  const candidates = [];
  if (explicit) candidates.push(resolvePath(explicit));
  if (process.env.NOVA_BUILD_TOOLS) candidates.push(resolvePath(process.env.NOVA_BUILD_TOOLS));
  const sdkRoots = [
    process.env.ANDROID_HOME,
    process.env.ANDROID_SDK_ROOT,
    process.env.LOCALAPPDATA ? path.join(process.env.LOCALAPPDATA, 'Android', 'Sdk') : null,
  ].filter(Boolean);
  for (const sdk of sdkRoots) {
    const buildToolsRoot = path.join(sdk, 'build-tools');
    if (!fs.existsSync(buildToolsRoot)) continue;
    const versions = fs.readdirSync(buildToolsRoot)
      .filter(name => fs.statSync(path.join(buildToolsRoot, name)).isDirectory())
      .sort(compareBuildTools);
    for (const version of versions) candidates.push(path.join(buildToolsRoot, version));
  }
  for (const dir of candidates) {
    if (!dir || !fs.existsSync(dir)) continue;
    const zipalign = firstExisting([path.join(dir, 'zipalign.exe'), path.join(dir, 'zipalign')]);
    const aapt2 = firstExisting([path.join(dir, 'aapt2.exe'), path.join(dir, 'aapt2')]);
    const apksignerJar = firstExisting([
      path.join(dir, 'lib', 'apksigner.jar'),
      path.join(dir, 'apksigner.jar'),
    ]);
    if (zipalign && aapt2 && apksignerJar) {
      return { dir, zipalign, aapt2, apksignerJar };
    }
  }
  throw new Error(
    'Android build-tools not found (need zipalign, aapt2 and lib/apksigner.jar). ' +
    'Set ANDROID_HOME/ANDROID_SDK_ROOT or pass --build-tools PATH.',
  );
}

function findPython(explicit) {
  const candidates = [explicit, process.env.NOVA_PYTHON, 'python', 'py'].filter(Boolean);
  for (const cmd of candidates) {
    const prefix = path.basename(cmd).toLowerCase() === 'py' ? ['-3'] : [];
    const result = spawnSync(cmd, [...prefix, '--version'], { encoding: 'utf8', windowsHide: true });
    if (result.error || result.status !== 0) continue;
    const version = `${result.stdout || ''}${result.stderr || ''}`;
    const match = /Python\s+(\d+)\.(\d+)/i.exec(version);
    if (match && Number(match[1]) >= 3) return { cmd, prefix };
  }
  throw new Error('Python 3 not found. Pass --python PATH or set NOVA_PYTHON.');
}

function findSiblingTool(javaCmd, tool) {
  const names = [`${tool}.exe`, tool];
  const dir = path.dirname(javaCmd);
  const candidates = [];
  if (dir && dir !== '.') {
    for (const name of names) candidates.push(path.join(dir, name));
  }
  for (const name of names) candidates.push(name);
  for (const candidate of candidates) {
    const result = spawnSync(candidate, ['-version'], { encoding: 'utf8', windowsHide: true });
    if (!result.error && (result.status === 0 || new RegExp(`${tool}\\s+\\d`, 'i').test(`${result.stdout || ''}${result.stderr || ''}`))) {
      return candidate;
    }
  }
  throw new Error(`${tool} not found next to ${javaCmd}. Install a full JDK (not just a JRE).`);
}

function findAndroidJar(buildToolsDir, explicit) {
  const candidates = [];
  if (explicit) candidates.push(resolvePath(explicit));
  if (process.env.ANDROID_PLATFORM) candidates.push(resolvePath(process.env.ANDROID_PLATFORM));
  const platforms = path.resolve(buildToolsDir, '..', '..', 'platforms');
  if (fs.existsSync(platforms)) {
    const dirs = fs.readdirSync(platforms)
      .filter(name => /^android-\d+$/.test(name))
      .sort((a, b) => Number(b.split('-')[1]) - Number(a.split('-')[1]));
    for (const dir of dirs) candidates.push(path.join(platforms, dir, 'android.jar'));
  }
  const found = firstExisting(candidates);
  if (!found) {
    throw new Error('android.jar not found under the SDK platforms directory. Set ANDROID_HOME or pass --android-jar PATH.');
  }
  return path.resolve(found);
}

function listFiles(dir, predicate) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...listFiles(full, predicate));
    else if (predicate(full)) out.push(full);
  }
  return out.sort();
}

function mergeCopyDir(srcDir, destDir) {
  fs.mkdirSync(destDir, { recursive: true });
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const from = path.join(srcDir, entry.name);
    const to = path.join(destDir, entry.name);
    if (entry.isDirectory()) mergeCopyDir(from, to);
    else fs.copyFileSync(from, to);
  }
}

// When an overlay adds values resources (e.g. res/values/nova_brief_widget.xml),
// apktool's decode of the prior APK has often folded the previous release's copy
// of those same names into res/values/strings.xml. Copying the overlay as-is
// would then define each name twice and aapt2 rejects the merge, so strip any
// same-named scalar value from the decoded files first.
function reconcileOverlayValues(resSrc, resDest) {
  const valuesSrc = path.join(resSrc, 'values');
  const valuesDest = path.join(resDest, 'values');
  if (!fs.existsSync(valuesSrc) || !fs.existsSync(valuesDest)) return [];
  const overlayFiles = fs.readdirSync(valuesSrc).filter(name => name.endsWith('.xml'));
  if (!overlayFiles.length) return [];
  const overlayFileSet = new Set(overlayFiles);
  const defs = new Map();
  const typePattern = /<(string|dimen|color|integer|bool)\s+name="([^"]+)"/g;
  for (const file of overlayFiles) {
    const text = fs.readFileSync(path.join(valuesSrc, file), 'utf8');
    for (const match of text.matchAll(typePattern)) {
      const type = match[1];
      const name = match[2];
      if (!defs.has(type)) defs.set(type, new Set());
      defs.get(type).add(name);
    }
  }
  const removed = [];
  for (const file of fs.readdirSync(valuesDest)) {
    if (!file.endsWith('.xml') || overlayFileSet.has(file)) continue;
    const filePath = path.join(valuesDest, file);
    let text = fs.readFileSync(filePath, 'utf8');
    let changed = false;
    for (const [type, names] of defs) {
      for (const name of names) {
        const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const re = new RegExp(
          `^[ \\t]*<${type}\\s+name="${escaped}"[^>]*?(?:\\/>|>[\\s\\S]*?<\\/${type}>)[ \\t]*\\r?\\n?`,
          'm',
        );
        if (re.test(text)) {
          text = text.replace(re, '');
          changed = true;
          removed.push(`${type}/${name} from ${file}`);
        }
      }
    }
    if (changed) fs.writeFileSync(filePath, text);
  }
  return removed;
}

function applyNativeOverlay(tree, overlayDir) {
  const resSrc = path.join(overlayDir, 'res');
  const smaliSrc = path.join(overlayDir, 'smali');
  let replacedValues = [];
  let expectedNewResFiles = [];
  if (fs.existsSync(resSrc)) {
    const resDest = path.join(tree, 'res');
    replacedValues = reconcileOverlayValues(resSrc, resDest);
    expectedNewResFiles = listFiles(resSrc, () => true)
      .map(file => path.relative(resSrc, file).replace(/\\/g, '/'))
      // res/values* directories compile into resources.arsc and are never stored as APK entries.
      .filter(rel => !/^values([-/]|$)/.test(rel) && !fs.existsSync(path.join(resDest, rel)));
    mergeCopyDir(resSrc, resDest);
  }
  if (fs.existsSync(smaliSrc)) mergeCopyDir(smaliSrc, path.join(tree, 'smali'));
  let insertedComponents = false;
  const componentsFile = path.join(overlayDir, 'manifest-components.xml');
  if (fs.existsSync(componentsFile)) {
    const manifestPath = path.join(tree, 'AndroidManifest.xml');
    let text = fs.readFileSync(manifestPath, 'utf8');
    const close = text.lastIndexOf('</application>');
    if (close === -1) throw new Error('Decoded AndroidManifest.xml has no </application> tag.');
    const lineStart = text.lastIndexOf('\n', close);
    const insertAt = lineStart !== -1 ? lineStart + 1 : close;
    const eol = text.includes('\r\n') ? '\r\n' : '\n';
    const declaredNames = new Set(
      [...text.matchAll(/android:name="([^"]+)"/g)].map(match => match[1]),
    );
    const sourceXml = fs.readFileSync(componentsFile, 'utf8').replace(/\r\n/g, '\n');
    const keptPermissions = [];
    const keptBlocks = [];
    let droppedBlocks = 0;
    for (const match of sourceXml.matchAll(/[ \t]*<uses-permission\b[^>]*\/>/g)) {
      const permXml = match[0];
      const name = /android:name="([^"]+)"/.exec(permXml)?.[1];
      if (name && declaredNames.has(name)) {
        droppedBlocks += 1;
        continue;
      }
      if (name) declaredNames.add(name);
      keptPermissions.push(permXml.trimEnd());
    }
    for (const match of sourceXml.matchAll(/[ \t]*<(receiver|service|activity|provider|activity-alias)\b[\s\S]*?<\/\1>/g)) {
      const blockXml = match[0];
      const name = /android:name="([^"]+)"/.exec(blockXml)?.[1];
      if (name && declaredNames.has(name)) {
        droppedBlocks += 1;
        continue;
      }
      keptBlocks.push(blockXml.trimEnd());
    }
    if (keptPermissions.length) {
      const appIdx = text.indexOf('<application');
      if (appIdx === -1) throw new Error('Decoded AndroidManifest.xml has no <application> tag.');
      const appLineStart = text.lastIndexOf('\n', appIdx);
      const permInsertAt = appLineStart !== -1 ? appLineStart + 1 : appIdx;
      const permBlock = keptPermissions.join('\n').replace(/\n/g, eol) + eol;
      text = text.slice(0, permInsertAt) + permBlock + text.slice(permInsertAt);
    }
    const closeAfterPerms = text.lastIndexOf('</application>');
    const closeLineStart = text.lastIndexOf('\n', closeAfterPerms);
    const compInsertAt = closeLineStart !== -1 ? closeLineStart + 1 : closeAfterPerms;
    const block = keptBlocks.length
      ? keptBlocks.join('\n').replace(/\n/g, eol) + eol
      : '';
    if (block) text = text.slice(0, compInsertAt) + block + text.slice(compInsertAt);
    else if (droppedBlocks === 0 && keptPermissions.length === 0) {
      throw new Error('manifest-components.xml has no component blocks to insert.');
    }
    if (droppedBlocks) console.log(`Native overlay manifest: skipped ${droppedBlocks} component(s) already declared in the decoded manifest.`);
    fs.writeFileSync(manifestPath, text);
    insertedComponents = keptBlocks.length > 0 || keptPermissions.length > 0;
  }
  return { insertedComponents, expectedNewResFiles };
}

function compileNativeDex({ javac, java, d8Jar, androidJar, nativeJavaDir, workDir, verbose }) {
  const sources = listFiles(nativeJavaDir, file => file.endsWith('.java'));
  if (!sources.length) throw new Error(`No .java sources found under ${nativeJavaDir}`);
  if (!fs.existsSync(d8Jar)) throw new Error(`d8.jar not found: ${d8Jar}`);
  const classesDir = path.join(workDir, 'native-classes');
  const dexDir = path.join(workDir, 'native-dex');
  fs.mkdirSync(classesDir, { recursive: true });
  fs.mkdirSync(dexDir, { recursive: true });
  run(
    javac,
    ['-encoding', 'UTF-8', '-source', '8', '-target', '8', '-nowarn', '-bootclasspath', androidJar, '-classpath', androidJar, '-d', classesDir, ...sources],
    { quiet: !verbose, verbose },
  );
  const classFiles = listFiles(classesDir, file => file.endsWith('.class'));
  if (!classFiles.length) throw new Error('javac produced no class files.');
  run(
    java,
    ['-cp', d8Jar, 'com.android.tools.r8.D8', '--min-api', '26', '--lib', androidJar, '--output', dexDir, ...classFiles],
    { quiet: !verbose, verbose },
  );
  const builtDex = path.join(dexDir, 'classes.dex');
  if (!fs.existsSync(builtDex)) throw new Error('d8 did not produce a classes.dex output.');
  const outDex = path.join(workDir, 'native-classes2.dex');
  fs.copyFileSync(builtDex, outDex);
  return outDex;
}

function latestPriorApk(versionName, versionCode) {
  const targetSuffix = Number(/11\.50\.(\d+)/.exec(versionName)?.[1] ?? NaN);
  const files = fs.readdirSync(projectRoot)
    .map(name => ({ name, match: /^NOVA_11\.50\.(\d+)_Glasiar\.apk$/.exec(name) }))
    .filter(entry => entry.match)
    .map(entry => ({ name: entry.name, suffix: Number(entry.match[1]) }))
    .filter(entry => Number.isFinite(entry.suffix) && (!Number.isFinite(targetSuffix) || entry.suffix < targetSuffix))
    .sort((a, b) => b.suffix - a.suffix);
  if (!files.length) {
    throw new Error(
      `No prior NOVA_11.50.*_Glasiar.apk found in ${projectRoot}. Pass --prior PATH.`,
    );
  }
  return path.join(projectRoot, files[0].name);
}

function setYmlField(text, field, value) {
  const re = new RegExp(`^(\\s*${field}:\\s*).*$`, 'm');
  if (!re.test(text)) throw new Error(`apktool.yml is missing ${field}`);
  return text.replace(re, `$1${value}`);
}

function dumpXmltree(aapt2, apk) {
  return run(aapt2, ['dump', 'xmltree', apk, '--file', 'AndroidManifest.xml'], { quiet: true }).stdout;
}

function dumpBadging(aapt2, apk) {
  return run(aapt2, ['dump', 'badging', apk], { quiet: true }).stdout;
}

function parseBadging(text) {
  const packageLine = /^package: name='([^']+)' versionCode='(\d+)' versionName='([^']*)'/m.exec(text);
  assert.ok(packageLine, 'aapt2 badging output is missing the package line');
  const label = /^application-label:'([^']*)'/m.exec(text)?.[1] ?? '';
  const sdk = Number(/^sdkVersion:'(\d+)'/m.exec(text)?.[1] ?? NaN);
  const targetSdk = Number(/^targetSdkVersion:'(\d+)'/m.exec(text)?.[1] ?? NaN);
  return {
    packageName: packageLine[1],
    versionCode: Number(packageLine[2]),
    versionName: packageLine[3],
    label,
    sdk,
    targetSdk,
  };
}

function parseManifestVersion(text) {
  return {
    versionCode: Number(/versionCode\(0x0101021b\)=(\d+)/.exec(text)?.[1] ?? NaN),
    versionName: /versionName\(0x0101021c\)="([^"]*)"/.exec(text)?.[1] ?? '',
  };
}

function manifestStructure(text) {
  return text.split(/\r?\n/)
    .filter(line => !/versionCode\(0x0101021b\)/.test(line) && !/versionName\(0x0101021c\)/.test(line))
    .map(line => line.replace(/ \(line=\d+\)/g, ''));
}

function parseSignature(text) {
  const flag = scheme => new RegExp(`Verified using ${scheme} scheme[^:]*: (true|false)`).exec(text)?.[1] === 'true';
  return {
    verifies: /^Verifies$/m.test(text),
    v1: flag('v1'),
    v2: flag('v2'),
    v3: flag('v3'),
    cert: (/Signer #1 certificate SHA-256 digest:\s*([0-9a-f:]+)/i.exec(text)?.[1] ?? '')
      .replace(/:/g, '')
      .toLowerCase(),
  };
}

function verifySignature(java, apksignerJar, apk) {
  const result = run(
    java,
    ['-jar', apksignerJar, 'verify', '--verbose', '--print-certs', apk],
    { quiet: true, allowFailure: true },
  );
  const text = `${result.stdout || ''}${result.stderr || ''}`;
  const signature = parseSignature(text);
  if (result.status !== 0 || !signature.verifies) {
    throw new Error(`apksigner verify failed for ${apk}:\n${text}`);
  }
  return signature;
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    usage();
    return;
  }
  const verbose = Boolean(args.verbose);
  const versionCode = Number(args['version-code'] ?? process.env.NOVA_APK_VERSION_CODE);
  if (!Number.isInteger(versionCode) || versionCode <= 0) {
    throw new Error('--version-code is required (positive integer).');
  }
  const versionName = String(args['version-name'] ?? process.env.NOVA_APK_VERSION_NAME ?? '').trim();
  if (!versionName) throw new Error('--version-name is required.');
  if (!/^[A-Za-z0-9][A-Za-z0-9 ._()+-]*$/.test(versionName)) {
    throw new Error('--version-name contains characters that are unsafe for apktool.yml or a filename.');
  }

  const passEnv = String(args['pass-env'] ?? 'NOVA_KEYSTORE_PASS');
  if (!/^[A-Z_][A-Z0-9_]*$/.test(passEnv)) throw new Error('--pass-env must be an environment variable name.');
  if (!process.env[passEnv]) {
    throw new Error(
      `Keystore password env var ${passEnv} is empty. Set it in your shell and rerun; never commit it.`,
    );
  }
  const keyPassEnv = args['key-pass-env'] ? String(args['key-pass-env']) : (process.env.NOVA_KEYSTORE_KEY_PASS ? 'NOVA_KEYSTORE_KEY_PASS' : '');
  if (keyPassEnv && !/^[A-Z_][A-Z0-9_]*$/.test(keyPassEnv)) {
    throw new Error('--key-pass-env must be an environment variable name.');
  }
  if (keyPassEnv && !process.env[keyPassEnv]) {
    throw new Error(`Key password env var ${keyPassEnv} is empty.`);
  }

  const priorAbs = args.prior
    ? resolvePath(args.prior)
    : latestPriorApk(versionName, versionCode);
  if (!fs.existsSync(priorAbs)) throw new Error(`Prior APK not found: ${priorAbs}`);
  const outAbs = args.out
    ? resolvePath(args.out)
    : path.join(projectRoot, `NOVA_${versionName.replace(/\s+/g, '_')}.apk`);
  if (priorAbs === outAbs) throw new Error('--out must not overwrite the prior APK.');
  if (fs.existsSync(outAbs) && !args.force) {
    throw new Error(`Output already exists (pass --force to replace it): ${outAbs}`);
  }

  const keystore = args.keystore
    ? resolvePath(args.keystore)
    : path.join(projectRoot, 'nova-release.jks');
  if (!fs.existsSync(keystore)) throw new Error(`Keystore not found: ${keystore}`);
  const alias = String(args.alias ?? 'nova-release');

  const distDir = args.dist ? resolvePath(args.dist) : path.join(repoRoot, 'dist');
  const distIndex = path.join(distDir, 'index.html');
  const distSw = path.join(distDir, 'sw.js');
  for (const file of [distIndex, distSw]) {
    if (!fs.existsSync(file)) {
      throw new Error(`Built asset missing: ${file}. Run "npm run appmint:build" first.`);
    }
  }

  const java = findJava();
  const apktool = findApktool(args.apktool);
  const buildTools = findBuildTools(args['build-tools']);
  const python = findPython(args.python);
  const nativeDex = args['native-dex'] ? resolvePath(args['native-dex']) : null;
  if (nativeDex && !fs.existsSync(nativeDex)) throw new Error(`Native dex not found: ${nativeDex}`);
  const nativeOverlayDir = args['native-overlay'] ? resolvePath(args['native-overlay']) : null;
  if (nativeOverlayDir && (!fs.existsSync(nativeOverlayDir) || !fs.statSync(nativeOverlayDir).isDirectory())) {
    throw new Error(`Native overlay directory not found: ${nativeOverlayDir}`);
  }
  const overlayResDir = nativeOverlayDir ? path.join(nativeOverlayDir, 'res') : null;
  const overlayReplacesMipmaps = Boolean(
    overlayResDir && fs.existsSync(overlayResDir) &&
    fs.readdirSync(overlayResDir, { withFileTypes: true })
      .some(entry => entry.isDirectory() && entry.name.startsWith('mipmap-')),
  );
  const nativeJavaDir = args['native-java'] ? resolvePath(args['native-java']) : null;
  if (nativeJavaDir && (!fs.existsSync(nativeJavaDir) || !fs.statSync(nativeJavaDir).isDirectory())) {
    throw new Error(`Native Java source directory not found: ${nativeJavaDir}`);
  }
  if (nativeJavaDir && nativeDex) throw new Error('Pass either --native-java or --native-dex, not both.');
  let resolvedNativeDex = nativeDex;

  const priorBadging = parseBadging(dumpBadging(buildTools.aapt2, priorAbs));
  if (priorBadging.packageName !== 'nova.sami.app') {
    throw new Error(`Unexpected prior package: ${priorBadging.packageName}`);
  }
  if (versionCode <= priorBadging.versionCode) {
    throw new Error(
      `--version-code ${versionCode} must be greater than the prior APK's ${priorBadging.versionCode}.`,
    );
  }

  const priorHashBefore = sha256File(priorAbs);
  const keystoreHashBefore = sha256File(keystore);
  const priorSignature = verifySignature(java, buildTools.apksignerJar, priorAbs);
  const expectedCert = (process.env.NOVA_EXPECTED_CERT_SHA256 || DEFAULT_CERT_SHA256)
    .replace(/:/g, '').toLowerCase();
  assert.equal(priorSignature.cert, expectedCert, 'Prior APK certificate does not match the expected release identity.');

  const workDir = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-apk-release-'));
  const tree = path.join(workDir, 'decoded');
  const rebuilt = path.join(workDir, 'rebuilt.apk');
  const unsigned = path.join(workDir, 'unsigned.apk');
  const aligned = path.join(workDir, 'aligned.apk');
  const signed = path.join(workDir, 'signed.apk');
  let success = false;
  try {
    if (nativeJavaDir) {
      console.log('Compiling native Java helpers (javac -source 8 -target 8 + d8 --min-api 26)...');
      resolvedNativeDex = compileNativeDex({
        javac: findSiblingTool(java, 'javac'),
        java,
        d8Jar: path.join(buildTools.dir, 'lib', 'd8.jar'),
        androidJar: findAndroidJar(buildTools.dir, args['android-jar']),
        nativeJavaDir,
        workDir,
        verbose,
      });
    }

    console.log(`\nDecoding prior release: ${path.basename(priorAbs)}`);
    run(java, ['-jar', apktool, 'd', '-f', '-o', tree, priorAbs], { quiet: !verbose, verbose });

    const ymlPath = path.join(tree, 'apktool.yml');
    if (!fs.existsSync(ymlPath)) throw new Error(`apktool.yml missing after decode: ${ymlPath}`);
    let yml = fs.readFileSync(ymlPath, 'utf8');
    yml = setYmlField(yml, 'versionCode', String(versionCode));
    yml = setYmlField(yml, 'versionName', versionName);
    yml = setYmlField(yml, 'apkFileName', path.basename(outAbs));
    fs.writeFileSync(ymlPath, yml);

    const treeAssets = path.join(tree, 'assets');
    if (!fs.existsSync(treeAssets)) throw new Error(`Decoded tree has no assets directory: ${treeAssets}`);
    fs.copyFileSync(distIndex, path.join(treeAssets, 'index.html'));
    fs.copyFileSync(distSw, path.join(treeAssets, 'sw.js'));

    let overlayResult = { insertedComponents: false };
    if (nativeOverlayDir) {
      console.log('Applying native overlay (res/, smali/, manifest components)...');
      overlayResult = applyNativeOverlay(tree, nativeOverlayDir);
    }

    console.log('Rebuilding AndroidManifest.xml with apktool…');
    run(java, ['-jar', apktool, 'b', tree, '-o', rebuilt], { quiet: !verbose, verbose });
    if (!fs.existsSync(rebuilt)) throw new Error('apktool did not produce a rebuilt APK.');

    const rebuiltManifest = dumpXmltree(buildTools.aapt2, rebuilt);
    const rebuiltVersion = parseManifestVersion(rebuiltManifest);
    assert.equal(rebuiltVersion.versionCode, versionCode, 'apktool did not bump versionCode in the rebuilt manifest.');
    assert.equal(rebuiltVersion.versionName, versionName, 'apktool did not bump versionName in the rebuilt manifest.');

    console.log('Assembling unsigned APK from the prior native payload + rebuilt manifest…');
    const packArgs = [
      packScript, 'repack',
      '--reference', priorAbs,
      '--rebuilt', rebuilt,
      '--output', unsigned,
      '--manifest-from-rebuilt',
      '--replace', `assets/index.html=${distIndex}`,
      '--replace', `assets/sw.js=${distSw}`,
    ];
    if (nativeOverlayDir) {
      packArgs.push(
        '--from-rebuilt', 'resources.arsc',
        '--from-rebuilt', 'classes.dex',
        '--new-from-rebuilt', 'res/',
        '--replace-from-rebuilt', 'res/layout/nova_',
        '--replace-from-rebuilt', 'res/xml/nova_',
        '--replace-from-rebuilt', 'res/drawable/nova_',
      );
      if (overlayReplacesMipmaps) {
        packArgs.push('--replace-from-rebuilt', 'res/mipmap-');
      }
    }
    if (resolvedNativeDex) {
      packArgs.push('--replace', `classes2.dex=${resolvedNativeDex}`, '--allow-add');
    }
    const packResult = run(python.cmd, [...python.prefix, ...packArgs], { quiet: true, verbose });
    const packReport = JSON.parse(packResult.stdout.trim());
    assert.equal(packReport.testzip, null, 'Repacked APK failed zip integrity.');
    assert.equal(packReport.duplicates, 0, 'Repacked APK contains duplicate entries.');

    const rebuiltResEntries = nativeOverlayDir
      ? (packReport.fromRebuilt || []).filter(name => name !== 'resources.arsc' && name !== 'classes.dex')
      : [];
    const addedEntrySet = new Set(packReport.added || []);
    const newResEntries = rebuiltResEntries.filter(name => addedEntrySet.has(name));
    const replacedResEntries = rebuiltResEntries.filter(name => !addedEntrySet.has(name));
    let rebuiltHashes = {};
    if (nativeOverlayDir) {
      assert.ok(
        newResEntries.length > 0 || overlayResult.expectedNewResFiles.length === 0,
        'Native overlay did not add any new res/ entries.',
      );
      if (overlayReplacesMipmaps) {
        assert.ok(replacedResEntries.length > 0, 'Native overlay mipmaps did not replace any existing res/ entries.');
      }
      const hashArgs = [packScript, 'entry-hash', '--apk', rebuilt];
      for (const name of ['resources.arsc', 'classes.dex', ...newResEntries, ...replacedResEntries]) hashArgs.push('--entry', name);
      const hashResult = run(python.cmd, [...python.prefix, ...hashArgs], { quiet: true, verbose });
      rebuiltHashes = JSON.parse(hashResult.stdout.trim()).entries;
      for (const name of ['resources.arsc', 'classes.dex', ...newResEntries, ...replacedResEntries]) {
        assert.ok(rebuiltHashes[name], `Apktool rebuild is missing ${name}.`);
      }
    }

    console.log('Aligning (zipalign -p 4)…');
    run(buildTools.zipalign, ['-f', '-p', '4', unsigned, aligned], { quiet: true, verbose });

    console.log('Signing (APK Signature Scheme v2 + v3, v1 off)…');
    const signArgs = [
      '-jar', buildTools.apksignerJar, 'sign',
      '--ks', keystore,
      '--ks-key-alias', alias,
      '--ks-pass', `env:${passEnv}`,
      '--v1-signing-enabled', 'false',
      '--v2-signing-enabled', 'true',
      '--v3-signing-enabled', 'true',
      '--v4-signing-enabled', 'false',
      '--in', aligned,
      '--out', signed,
    ];
    if (keyPassEnv) signArgs.push('--key-pass', `env:${keyPassEnv}`);
    run(java, signArgs, { quiet: !verbose, verbose });
    for (const leftover of [`${signed}.idsig`, `${aligned}.idsig`]) {
      fs.rmSync(leftover, { force: true });
    }
    if (!fs.existsSync(signed)) throw new Error('apksigner did not produce a signed APK.');

    console.log('Verifying signature, alignment, manifest and entry diff…');
    const signature = verifySignature(java, buildTools.apksignerJar, signed);
    assert.equal(signature.v1, false, 'v1 signing must stay disabled.');
    assert.equal(signature.v2, true, 'APK Signature Scheme v2 is missing.');
    assert.equal(signature.v3, true, 'APK Signature Scheme v3 is missing.');
    assert.equal(signature.cert, expectedCert, 'Signed APK certificate does not match the release identity.');

    run(buildTools.zipalign, ['-c', '-p', '4', signed], { quiet: true, verbose });

    const badging = parseBadging(dumpBadging(buildTools.aapt2, signed));
    assert.equal(badging.packageName, 'nova.sami.app');
    assert.equal(badging.versionCode, versionCode);
    assert.equal(badging.versionName, versionName);
    assert.equal(badging.label, 'Nova', 'Application label must stay "Nova".');
    assert.equal(badging.sdk, 26, 'minSdkVersion must stay 26.');
    assert.equal(badging.targetSdk, 35, 'targetSdkVersion must stay 35.');

    const manifest = dumpXmltree(buildTools.aapt2, signed);
    const manifestVersion = parseManifestVersion(manifest);
    assert.equal(manifestVersion.versionCode, versionCode);
    assert.equal(manifestVersion.versionName, versionName);
    assert.match(manifest, /allowBackup\(0x01010280\)=false/, 'allowBackup must stay false.');
    assert.match(manifest, /usesCleartextTraffic\(0x010104ec\)=true/, 'usesCleartextTraffic must stay true.');
    const aliasCount = (manifest.match(/E: activity-alias/g) || []).length;
    const enabledAliases = (manifest.match(/android:enabled\(0x0101000e\)=true/g) || []).length;
    assert.ok(aliasCount > 0, 'Manifest has no launcher activity-alias entries.');
    assert.equal(enabledAliases, 1, 'Exactly one launcher activity-alias must be enabled.');
    if (overlayResult.insertedComponents) {
      assert.equal(
        manifestStructure(manifest).join('\n'),
        manifestStructure(rebuiltManifest).join('\n'),
        'Signed manifest structure differs from the apktool rebuild.',
      );
      const priorStructure = manifestStructure(dumpXmltree(buildTools.aapt2, priorAbs));
      let cursor = 0;
      for (const line of manifestStructure(manifest)) {
        if (cursor < priorStructure.length && line === priorStructure[cursor]) cursor += 1;
      }
      assert.equal(cursor, priorStructure.length, 'Manifest changed outside the declared native overlay components.');
      const widgetProviders = [
        'NovaBriefWidgetProvider',
        'NovaBriefCompactWidgetProvider',
        'NovaBriefWideWidgetProvider',
        'NovaWeatherWidgetProvider',
        'NovaHeadlineWidgetProvider',
        'NovaStudyStreakWidgetProvider',
        'NovaExamWidgetProvider',
        'NovaPlanWidgetProvider',
        'NovaMediaWidgetProvider',
        'NovaToolsWidgetProvider',
        'NovaMotivationWidgetProvider',
      ];
      for (const providerClass of widgetProviders) {
        assert.match(
          manifest,
          new RegExp(`E: receiver[\\s\\S]{0,900}?name\\(0x01010003\\)="nova\\.sami\\.app\\.${providerClass}"[\\s\\S]{0,900}?exported\\(0x01010010\\)=true`),
          `Manifest is missing the exported ${providerClass} receiver.`,
        );
      }
      // aapt2 dump prints each action value twice (decoded value + Raw:), so
      // match the decoded attribute form only.
      assert.equal(
        (manifest.match(/name\(0x01010003\)="android\.appwidget\.action\.APPWIDGET_UPDATE"/g) || []).length,
        widgetProviders.length,
        'Every widget receiver must declare APPWIDGET_UPDATE.',
      );
      assert.equal(
        (manifest.match(/name\(0x01010003\)="android\.appwidget\.provider"/g) || []).length,
        widgetProviders.length,
        'Every widget receiver must declare appwidget provider metadata.',
      );
      assert.match(
        manifest,
        /E: service[\s\S]{0,900}?name\(0x01010003\)="nova\.sami\.app\.NovaBriefTileService"[\s\S]{0,900}?exported\(0x01010010\)=true/,
        'Manifest is missing the exported NovaBriefTileService.',
      );
      assert.match(manifest, /BIND_QUICK_SETTINGS_TILE/, 'Tile service is missing the BIND_QUICK_SETTINGS_TILE permission.');
      assert.match(manifest, /android\.service\.quicksettings\.action\.QS_TILE/, 'Tile service is missing the QS_TILE action.');
      assert.match(manifest, /REQUEST_INSTALL_PACKAGES/, 'Manifest is missing REQUEST_INSTALL_PACKAGES permission for self-update.');
      assert.match(
        manifest,
        /E: provider[\s\S]{0,900}?name\(0x01010003\)="androidx\.core\.content\.FileProvider"[\s\S]{0,900}?authorities\(0x01010018\)="nova\.sami\.app\.fileprovider"/,
        'Manifest is missing the FileProvider authority for self-update APKs.',
      );
      assert.match(manifest, /RECEIVE_BOOT_COMPLETED/, 'Manifest is missing RECEIVE_BOOT_COMPLETED for hourly JobScheduler sync.');
      assert.match(
        manifest,
        /E: service[\s\S]{0,900}?name\(0x01010003\)="nova\.sami\.app\.NovaHourlySyncService"[\s\S]{0,900}?BIND_JOB_SERVICE/,
        'Manifest is missing NovaHourlySyncService with BIND_JOB_SERVICE.',
      );
    } else {
      assert.deepEqual(
        manifestStructure(manifest),
        manifestStructure(dumpXmltree(buildTools.aapt2, priorAbs)),
        'Manifest structure changed beyond versionCode/versionName.',
      );
    }

    if (overlayReplacesMipmaps) {
      console.log('Checking launcher icon transparency (PNG/WebP alpha)…');
      const iconResult = run(python.cmd, [...python.prefix, '-c', LAUNCHER_ICON_CHECK, signed], { quiet: true, verbose });
      const iconReport = JSON.parse(iconResult.stdout.trim());
      assert.equal(
        iconReport.failures.length,
        0,
        `Launcher icons must be transparent RGBA images: ${iconReport.failures.slice(0, 5).join('; ')}`,
      );
      assert.equal(iconReport.checked, 114, `Expected 114 transparent launcher icon entries, checked ${iconReport.checked}.`);
    }

    if (nativeOverlayDir) {
      const resourcesDump = run(buildTools.aapt2, ['dump', 'resources', signed], { quiet: true }).stdout;
      for (const marker of [
        'nova_brief_widget_bg', 'nova_brief_tile_icon',
        'nova_brief_widget_info', 'nova_brief_compact_widget_info', 'nova_brief_wide_widget_info',
        'nova_weather_widget_info', 'nova_headline_widget_info', 'nova_streak_widget_info',
        'nova_exam_widget_info', 'nova_plan_widget_info',
        'nova_media_widget_info', 'nova_tools_widget_info', 'nova_motivation_widget_info',
        'nova_weather_widget_bg', 'nova_headline_widget_bg', 'nova_streak_widget_bg',
        'nova_exam_widget_bg', 'nova_plan_widget_bg',
        'nova_media_widget_bg', 'nova_tools_widget_bg', 'nova_motivation_widget_bg',
        'nova_brief_widget_label', 'nova_brief_compact_label', 'nova_brief_wide_label',
        'nova_weather_widget_label', 'nova_headline_widget_label', 'nova_streak_widget_label',
        'nova_exam_widget_label', 'nova_plan_widget_label',
        'nova_media_widget_label', 'nova_tools_widget_label', 'nova_motivation_widget_label',
        'nova_brief_widget_description', 'nova_brief_compact_description', 'nova_brief_wide_description',
        'nova_weather_widget_description', 'nova_headline_widget_description', 'nova_streak_widget_description',
        'nova_exam_widget_description', 'nova_plan_widget_description',
        'nova_media_widget_description', 'nova_tools_widget_description', 'nova_motivation_widget_description',
        'nova_brief_tile_label', 'nova_streak_widget_empty_timer',
        'nova_weather_widget_title', 'nova_headline_widget_title', 'nova_streak_widget_title',
        'nova_exam_widget_title', 'nova_plan_widget_title',
        'nova_media_widget_title', 'nova_tools_widget_title', 'nova_motivation_widget_title',
      ]) {
        assert.ok(resourcesDump.includes(marker), `Signed APK resource table is missing ${marker}.`);
      }
      // Each widget layout must compile and reference every id its provider binds.
      const layoutChecks = [
        ['res/layout/nova_brief_widget.xml', [
          'nova_brief_widget_root', 'nova_brief_widget_title', 'nova_brief_widget_streak',
          'nova_brief_widget_weather', 'nova_brief_widget_condition', 'nova_brief_widget_headline',
          'nova_brief_widget_meta',
        ]],
        ['res/layout/nova_brief_compact_widget.xml', [
          'nova_brief_compact_root', 'nova_brief_compact_title', 'nova_brief_compact_streak',
          'nova_brief_compact_weather', 'nova_brief_compact_condition', 'nova_brief_compact_headline',
        ]],
        ['res/layout/nova_brief_wide_widget.xml', [
          'nova_brief_wide_root', 'nova_brief_wide_title', 'nova_brief_wide_streak',
          'nova_brief_wide_weather', 'nova_brief_wide_condition', 'nova_brief_wide_headline',
          'nova_brief_wide_meta',
        ]],
        ['res/layout/nova_weather_widget.xml', [
          'nova_weather_widget_root', 'nova_weather_widget_title', 'nova_weather_widget_temp',
          'nova_weather_widget_condition', 'nova_weather_widget_city', 'nova_weather_widget_meta',
        ]],
        ['res/layout/nova_headline_widget.xml', [
          'nova_headline_widget_root', 'nova_headline_widget_title', 'nova_headline_widget_source',
          'nova_headline_widget_headline',
        ]],
        ['res/layout/nova_streak_widget.xml', [
          'nova_streak_widget_root', 'nova_streak_widget_title', 'nova_streak_widget_streak',
          'nova_streak_widget_caption', 'nova_streak_widget_timer', 'nova_streak_widget_meta',
        ]],
        ['res/layout/nova_exam_widget.xml', [
          'nova_exam_widget_root', 'nova_exam_widget_title', 'nova_exam_widget_days',
          'nova_exam_widget_caption', 'nova_exam_widget_date',
        ]],
        ['res/layout/nova_plan_widget.xml', [
          'nova_plan_widget_root', 'nova_plan_widget_title', 'nova_plan_widget_progress',
          'nova_plan_widget_tasks', 'nova_plan_widget_meta',
        ]],
        ['res/layout/nova_media_widget.xml', [
          'nova_media_widget_root', 'nova_media_widget_title', 'nova_media_widget_state',
          'nova_media_widget_track', 'nova_media_widget_subtitle', 'nova_media_widget_progress',
          'nova_media_widget_meta',
        ]],
        ['res/layout/nova_tools_widget.xml', [
          'nova_tools_widget_root', 'nova_tools_widget_title', 'nova_tools_widget_python',
          'nova_tools_widget_typing', 'nova_tools_widget_notes', 'nova_tools_widget_meta',
        ]],
        ['res/layout/nova_motivation_widget.xml', [
          'nova_motivation_widget_root', 'nova_motivation_widget_title', 'nova_motivation_widget_quote',
          'nova_motivation_widget_by', 'nova_motivation_widget_meta',
        ]],
      ];
      for (const [layoutEntry, idNames] of layoutChecks) {
        const layoutTree = run(buildTools.aapt2, ['dump', 'xmltree', signed, '--file', layoutEntry], { quiet: true, allowFailure: true });
        assert.equal(layoutTree.status, 0, `Compiled ${layoutEntry} is missing from the signed APK.`);
        for (const name of idNames) {
          const match = new RegExp(`resource (0x[0-9a-f]+) id/${name}\\b`).exec(resourcesDump);
          assert.ok(match, `Signed APK resource table is missing id/${name}.`);
          assert.ok(
            layoutTree.stdout.includes(`@${match[1]}`),
            `${layoutEntry} is missing a reference to id/${name} (${match[1]}).`,
          );
        }
      }
      // Each provider info XML must compile with the intended target cell size.
      const providerChecks = [
        ['res/xml/nova_brief_widget_info.xml', 4, 2],
        ['res/xml/nova_brief_compact_widget_info.xml', 2, 2],
        ['res/xml/nova_brief_wide_widget_info.xml', 4, 1],
        ['res/xml/nova_weather_widget_info.xml', 2, 2],
        ['res/xml/nova_headline_widget_info.xml', 4, 1],
        ['res/xml/nova_streak_widget_info.xml', 2, 2],
        ['res/xml/nova_exam_widget_info.xml', 2, 2],
        ['res/xml/nova_plan_widget_info.xml', 4, 2],
        ['res/xml/nova_media_widget_info.xml', 4, 2],
        ['res/xml/nova_tools_widget_info.xml', 4, 2],
        ['res/xml/nova_motivation_widget_info.xml', 4, 2],
      ];
      for (const [providerEntry, cellsWide, cellsHigh] of providerChecks) {
        const providerTree = run(buildTools.aapt2, ['dump', 'xmltree', signed, '--file', providerEntry], { quiet: true, allowFailure: true });
        assert.equal(providerTree.status, 0, `Compiled ${providerEntry} is missing from the signed APK.`);
        assert.match(providerTree.stdout, /appwidget-provider/, `${providerEntry} is not an appwidget-provider XML.`);
        assert.match(providerTree.stdout, new RegExp(`targetCellWidth\\(0x[0-9a-f]+\\)=${cellsWide}\\b`), `${providerEntry} has the wrong targetCellWidth.`);
        assert.match(providerTree.stdout, new RegExp(`targetCellHeight\\(0x[0-9a-f]+\\)=${cellsHigh}\\b`), `${providerEntry} has the wrong targetCellHeight.`);
      }
    }

    const diffArgs = [
      packScript, 'diff',
      '--reference', priorAbs,
      '--candidate', signed,
    ];
    for (const entry of [
      'AndroidManifest.xml', 'assets/index.html', 'assets/sw.js', 'classes.dex', 'classes2.dex', 'resources.arsc',
      ...newResEntries, ...replacedResEntries,
    ]) {
      diffArgs.push('--track', entry);
    }
    const diffResult = run(python.cmd, [...python.prefix, ...diffArgs], { quiet: true, verbose });
    const diff = JSON.parse(diffResult.stdout.trim());
    assert.equal(diff.testzip, null, 'Signed APK failed zip integrity.');
    assert.equal(diff.duplicates.candidate, 0, 'Signed APK contains duplicate entries.');
    assert.deepEqual(diff.meta, [], 'Signed APK still contains META-INF signature entries (v1 must stay off).');

    const changed = diff.changed.map(entry => entry.name).sort();
    const allowed = new Set(['AndroidManifest.xml', 'assets/index.html', 'assets/sw.js']);
    if (resolvedNativeDex) allowed.add('classes2.dex');
    if (nativeOverlayDir) {
      allowed.add('resources.arsc');
      allowed.add('classes.dex');
      for (const name of replacedResEntries) allowed.add(name);
    }
    for (const name of changed) {
      assert.ok(allowed.has(name), `Unexpected entry changed: ${name}`);
    }
    assert.ok(changed.includes('AndroidManifest.xml'), 'AndroidManifest.xml must change for the version bump.');

    const distIndexHash = sha256File(distIndex);
    const distSwHash = sha256File(distSw);
    const indexTracked = diff.tracked['assets/index.html'];
    const swTracked = diff.tracked['assets/sw.js'];
    assert.ok(indexTracked?.candidate, 'Entry diff is missing assets/index.html.');
    assert.equal(indexTracked.candidate.sha256, distIndexHash, 'Packaged assets/index.html does not match dist/index.html.');
    assert.equal(
      changed.includes('assets/index.html'),
      indexTracked.reference.sha256 !== distIndexHash,
      'assets/index.html change state does not match dist/index.html.',
    );
    assert.ok(swTracked?.candidate, 'Entry diff is missing assets/sw.js.');
    assert.equal(swTracked.candidate.sha256, distSwHash, 'Packaged assets/sw.js does not match dist/sw.js.');
    assert.equal(
      changed.includes('assets/sw.js'),
      swTracked.reference.sha256 !== distSwHash,
      'assets/sw.js should only change when dist/sw.js changed.',
    );

    const dexTracked = diff.tracked['classes.dex'];
    const arscTracked = diff.tracked['resources.arsc'];
    if (nativeOverlayDir) {
      assert.equal(arscTracked.candidate.sha256, rebuiltHashes['resources.arsc'].sha256, 'resources.arsc does not match the apktool rebuild.');
      assert.equal(
        changed.includes('resources.arsc'),
        arscTracked.reference.sha256 !== rebuiltHashes['resources.arsc'].sha256,
        'resources.arsc change state does not match the apktool rebuild.',
      );
      assert.equal(dexTracked.candidate.sha256, rebuiltHashes['classes.dex'].sha256, 'classes.dex does not match the apktool rebuild.');
      for (const name of newResEntries) {
        const tracked = diff.tracked[name];
        assert.ok(tracked?.candidate, `Entry diff is missing ${name}.`);
        assert.equal(tracked.candidate.sha256, rebuiltHashes[name].sha256, `New resource ${name} does not match the apktool rebuild.`);
        assert.ok(diff.added.includes(name), `New resource ${name} was not added.`);
      }
      if (overlayReplacesMipmaps) {
        assert.ok(replacedResEntries.length > 0, 'Replaced res/ entries were not reported by the repack (expected mipmap icon replacements).');
      }
      for (const name of replacedResEntries) {
        const tracked = diff.tracked[name];
        assert.ok(tracked?.candidate, `Entry diff is missing replaced resource ${name}.`);
        assert.equal(tracked.candidate.sha256, rebuiltHashes[name].sha256, `Replaced resource ${name} does not match the apktool rebuild.`);
        // A replaced entry may legitimately rebuild to the exact bytes the prior
        // APK already shipped (e.g. re-applying the same transparent mipmaps), in
        // which case the diff reports it as unchanged rather than changed.
        const expectedChanged = tracked.reference.sha256 !== tracked.candidate.sha256;
        assert.equal(
          changed.includes(name),
          expectedChanged,
          `Replaced resource ${name} change state does not match the rebuilt bytes.`,
        );
        assert.ok(!diff.added.includes(name), `Replaced resource ${name} must not be reported as added.`);
      }
    } else {
      assert.equal(dexTracked.candidate.sha256, dexTracked.reference.sha256, 'classes.dex must stay byte-identical.');
      assert.equal(arscTracked.candidate.sha256, arscTracked.reference.sha256, 'resources.arsc must stay byte-identical.');
    }

    const classes2Tracked = diff.tracked['classes2.dex'];
    if (resolvedNativeDex) {
      const nativeDexHash = sha256File(resolvedNativeDex);
      assert.ok(classes2Tracked?.candidate, 'Signed APK has no classes2.dex after native injection.');
      assert.equal(classes2Tracked.candidate.sha256, nativeDexHash, 'Injected classes2.dex does not match the native dex.');
      assert.equal(
        changed.includes('classes2.dex'),
        classes2Tracked.reference?.sha256 !== nativeDexHash,
        'classes2.dex change state does not match the native dex.',
      );
    } else {
      assert.ok(classes2Tracked?.candidate, 'Signed APK has no classes2.dex.');
      assert.equal(classes2Tracked.candidate.sha256, classes2Tracked.reference?.sha256, 'classes2.dex must stay byte-identical without native Java/dex.');
      assert.ok(!changed.includes('classes2.dex'), 'classes2.dex changed without native Java/dex.');
    }

    const expectedAdded = [
      ...newResEntries,
      ...(resolvedNativeDex && !classes2Tracked.reference ? ['classes2.dex'] : []),
    ].sort();
    assert.deepEqual(diff.added, expectedAdded, 'Unexpected added entries.');
    assert.deepEqual([...(packReport.added || [])].sort(), expectedAdded, 'Repack report added entries do not match the verified diff.');
    assert.deepEqual(diff.removed, [], 'Entries were removed unexpectedly.');

    assert.equal(sha256File(priorAbs), priorHashBefore, 'Prior APK was modified.');
    assert.equal(sha256File(keystore), keystoreHashBefore, 'Keystore was modified.');

    fs.mkdirSync(path.dirname(outAbs), { recursive: true });
    fs.copyFileSync(signed, outAbs);
    fs.rmSync(`${outAbs}.idsig`, { force: true });
    const finalHash = sha256File(outAbs);
    const signedHash = sha256File(signed);
    assert.equal(finalHash, signedHash, 'Final APK copy differs from the verified signed APK.');
    const finalSize = fs.statSync(outAbs).size;

    console.log('\nNOVA APK release ready');
    console.log(`  file:        ${outAbs}`);
    console.log(`  version:     ${versionCode} · ${versionName}`);
    console.log(`  size:        ${finalSize} bytes`);
    console.log(`  SHA-256:     ${finalHash.toUpperCase()}`);
    console.log(`  certificate: ${signature.cert} (v2+v3, v1 off)`);
    console.log(`  entries:     ${diff.candidateEntries} · 0 META-INF · 0 duplicates`);
    console.log(`  changed:     ${changed.join(', ')}`);
    if (diff.added.length) console.log(`  added:       ${diff.added.join(', ')}`);
    console.log(`  launcher:    ${aliasCount} activity-alias entries, ${enabledAliases} enabled`);
    console.log(`  prior APK:   ${path.basename(priorAbs)} unchanged`);
    console.log('  .idsig:      cleaned');
    success = true;
  } finally {
    if (args['keep-temp']) {
      console.log(`\nTemporary work directory kept: ${workDir}`);
    } else if (success) {
      fs.rmSync(workDir, { recursive: true, force: true });
    } else {
      console.error(`\nWork directory kept for inspection: ${workDir}`);
    }
  }
}

try {
  main();
} catch (error) {
  console.error(`\nAPK release failed: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
}
