#!/usr/bin/env python3
"""Zip helper for the NOVA Glasiar APK release line.

Subcommands
-----------
repack
    Copy every entry from a prior release APK and swap in only the compiled
    entries requested by the caller. This keeps the native payload
    (resources.arsc, classes.dex, classes2.dex, res/, other assets)
    byte-identical while allowing AndroidManifest.xml and the bundled web
    assets to be replaced.

diff
    Compare two APKs entry-by-entry using uncompressed bytes and print a JSON
    report (added/removed/changed entries, duplicates, signature entries and
    hashes for tracked entries).

The script only uses the Python standard library so it runs on the same
Windows/JDK toolchain documented in AGENTS.md section 6.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import sys
import time
import zipfile
from pathlib import Path

SIGNATURE_SUFFIXES = ('.SF', '.RSA', '.DSA', '.EC')


def is_v1_signature_entry(name: str) -> bool:
    if not name.startswith('META-INF/'):
        return False
    upper = name.upper()
    return upper == 'META-INF/MANIFEST.MF' or upper.endswith(SIGNATURE_SUFFIXES)


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def entry_hash(data: bytes) -> dict:
    return {'size': len(data), 'sha256': sha256_bytes(data)}


def parse_replacements(values: list[str]) -> dict[str, bytes]:
    payload: dict[str, bytes] = {}
    for value in values:
        if '=' not in value:
            raise SystemExit(f'--replace expects ENTRY=PATH, got: {value}')
        name, raw_path = value.split('=', 1)
        if not name or not raw_path:
            raise SystemExit(f'--replace expects ENTRY=PATH, got: {value}')
        path = Path(raw_path)
        if not path.is_file():
            raise SystemExit(f'Replacement file not found for {name}: {raw_path}')
        payload[name] = path.read_bytes()
    return payload


def read_manifest_from_apk(path: Path) -> bytes:
    with zipfile.ZipFile(path) as apk:
        try:
            return apk.read('AndroidManifest.xml')
        except KeyError as exc:
            raise SystemExit(f'{path} has no AndroidManifest.xml entry') from exc


def command_repack(args: argparse.Namespace) -> None:
    reference = Path(args.reference)
    rebuilt = Path(args.rebuilt)
    output = Path(args.output)
    for path, label in ((reference, 'reference APK'), (rebuilt, 'rebuilt APK')):
        if not path.is_file():
            raise SystemExit(f'{label} not found: {path}')

    payload = parse_replacements(args.replace)
    if args.manifest_from_rebuilt:
        payload['AndroidManifest.xml'] = read_manifest_from_apk(rebuilt)

    with zipfile.ZipFile(reference) as ref:
        names = ref.namelist()
        if len(names) != len(set(names)):
            raise SystemExit('Reference APK contains duplicate entry names; refusing to repack.')
        existing = set(names)
        missing = sorted(set(payload) - existing)
        if missing and not args.allow_add:
            raise SystemExit(
                'Replacement entries are missing from the reference APK '
                f'(pass --allow-add to append them): {", ".join(missing)}'
            )

        dropped: list[str] = []
        written: list[str] = []
        output.parent.mkdir(parents=True, exist_ok=True)
        with zipfile.ZipFile(output, 'w') as out:
            for info in ref.infolist():
                if is_v1_signature_entry(info.filename):
                    dropped.append(info.filename)
                    continue
                data = payload.get(info.filename)
                if data is None:
                    data = ref.read(info.filename)
                # Reuse the reference ZipInfo so compression method, timestamp
                # and external attributes stay identical for untouched entries.
                out.writestr(info, data)
                written.append(info.filename)
            for name in sorted(set(payload) - existing):
                info = zipfile.ZipInfo(name, date_time=time.localtime()[:6])
                info.compress_type = zipfile.ZIP_DEFLATED
                info.external_attr = 0o600 << 16
                out.writestr(info, payload[name])
                written.append(name)

    with zipfile.ZipFile(output) as out:
        bad = out.testzip()
        names = out.namelist()
        duplicates = len(names) - len(set(names))
        meta = [name for name in names if name.startswith('META-INF/')]
        dex = [name for name in names if name.endswith('.dex')]
        if bad is not None:
            raise SystemExit(f'Repacked APK failed zip integrity check at: {bad}')
        if duplicates:
            raise SystemExit(f'Repacked APK has {duplicates} duplicate entry names.')

    report = {
        'output': str(output),
        'bytes': output.stat().st_size,
        'sha256': sha256_bytes(output.read_bytes()),
        'entries': len(names),
        'replaced': sorted(payload),
        'added': sorted(set(payload) - existing),
        'dropped': dropped,
        'meta': meta,
        'dex': dex,
        'duplicates': duplicates,
        'testzip': None,
    }
    print(json.dumps(report, ensure_ascii=False))


def command_diff(args: argparse.Namespace) -> None:
    reference = Path(args.reference)
    candidate = Path(args.candidate)
    for path, label in ((reference, 'reference APK'), (candidate, 'candidate APK')):
        if not path.is_file():
            raise SystemExit(f'{label} not found: {path}')

    tracked_names: list[str] = []
    for value in args.track:
        tracked_names.extend(part for part in value.split(',') if part)
    tracked_names = sorted(set(tracked_names))

    with zipfile.ZipFile(reference) as ref, zipfile.ZipFile(candidate) as cand:
        ref_names = ref.namelist()
        cand_names = cand.namelist()
        ref_set = set(ref_names)
        cand_set = set(cand_names)

        added = sorted(cand_set - ref_set)
        removed = sorted(ref_set - cand_set)
        changed: list[dict] = []
        tracked: dict[str, dict] = {}

        for name in cand_names:
            if name not in ref_set:
                continue
            ref_data = ref.read(name)
            cand_data = cand.read(name)
            if ref_data != cand_data:
                changed.append({
                    'name': name,
                    'referenceBytes': len(ref_data),
                    'candidateBytes': len(cand_data),
                    'referenceSha256': sha256_bytes(ref_data),
                    'candidateSha256': sha256_bytes(cand_data),
                })
            if name in tracked_names:
                tracked[name] = {
                    'reference': entry_hash(ref_data),
                    'candidate': entry_hash(cand_data),
                }

        for name in tracked_names:
            if name not in tracked:
                tracked[name] = {
                    'reference': entry_hash(ref.read(name)) if name in ref_set else None,
                    'candidate': entry_hash(cand.read(name)) if name in cand_set else None,
                }

        report = {
            'referenceEntries': len(ref_names),
            'candidateEntries': len(cand_names),
            'added': added,
            'removed': removed,
            'changed': changed,
            'duplicates': {
                'reference': len(ref_names) - len(ref_set),
                'candidate': len(cand_names) - len(cand_set),
            },
            'meta': sorted(name for name in cand_names if name.startswith('META-INF/')),
            'testzip': cand.testzip(),
            'tracked': tracked,
        }
    print(json.dumps(report, ensure_ascii=False))


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description='NOVA release APK zip helper')
    sub = parser.add_subparsers(dest='command', required=True)

    repack = sub.add_parser('repack', help='copy a reference APK and swap selected entries')
    repack.add_argument('--reference', required=True, help='prior release APK')
    repack.add_argument('--rebuilt', required=True, help='apktool rebuild output')
    repack.add_argument('--output', required=True, help='unsigned APK to write')
    repack.add_argument('--replace', action='append', default=[], metavar='ENTRY=PATH',
                        help='replace an entry with the bytes of PATH (repeatable)')
    repack.add_argument('--manifest-from-rebuilt', action='store_true',
                        help='take AndroidManifest.xml from the apktool rebuild')
    repack.add_argument('--allow-add', action='store_true',
                        help='allow replacement entries that are not in the reference')
    repack.set_defaults(func=command_repack)

    diff = sub.add_parser('diff', help='compare two APKs entry-by-entry')
    diff.add_argument('--reference', required=True, help='prior release APK')
    diff.add_argument('--candidate', required=True, help='new APK')
    diff.add_argument('--track', action='append', default=[], metavar='ENTRY[,ENTRY]',
                      help='include hashes for these entries (repeatable)')
    diff.set_defaults(func=command_diff)

    return parser


def main(argv: list[str] | None = None) -> int:
    parser = build_parser()
    args = parser.parse_args(argv)
    args.func(args)
    return 0


if __name__ == '__main__':
    sys.exit(main())
