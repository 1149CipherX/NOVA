// Safe educational Python interpreter (no eval, no new Function, step-capped).
// Supports: input() (interactive or batch stdin), print(sep, end), variables,
// multiple/tuple assignment, arithmetic, strings & f-strings, lists/tuples/dicts,
// comprehensions, slicing, for-in (with tuple unpacking), while, break, continue,
// def functions + recursion, if/elif/else, safe math/random modules, and built-ins.

type Val = number | string | boolean | null | Val[] | PyDict;

interface PyDict {
  __dict: true;
  map: Map<string, Val>;
}

interface PyFunc {
  params: { name: string; def?: string }[];
  bodyStart: number;
  bodyEnd: number;
  bodyIndent: number;
  closure: Map<string, Val>;
}

interface Line { indent: number; text: string; n: number }

export interface PyRunOptions {
  inputs?: string[];
  interactive?: boolean;
}

export interface PyResult {
  output: string[];
  error: string | null;
  waitingInput?: { prompt: string; index: number };
}

class BreakSignal {}
class ContinueSignal {}
class ReturnSignal { constructor(public value: Val) {} }
class NeedInputSignal { constructor(public prompt: string, public index: number) {} }

const isDict = (v: unknown): v is PyDict => !!v && typeof v === 'object' && '__dict' in v;
const mkDict = (entries: [string, Val][] = []): PyDict => ({ __dict: true, map: new Map(entries) });

const truthy = (v: Val): boolean => {
  if (v === null || v === false) return false;
  if (v === 0) return false;
  if (v === '') return false;
  if (Array.isArray(v)) return v.length > 0;
  if (isDict(v)) return v.map.size > 0;
  return true;
};

const pyStr = (v: Val): string => {
  if (v === null) return 'None';
  if (v === true) return 'True';
  if (v === false) return 'False';
  if (Array.isArray(v)) {
    return '[' + v.map(x => (typeof x === 'string' ? `'${x}'` : pyStr(x))).join(', ') + ']';
  }
  if (isDict(v)) {
    const parts: string[] = [];
    v.map.forEach((val, k) => parts.push(`'${k}': ${typeof val === 'string' ? `'${val}'` : pyStr(val)}`));
    return `{${parts.join(', ')}}`;
  }
  return String(v);
};

const num = (v: Val): number => {
  if (typeof v === 'number') return v;
  if (typeof v === 'boolean') return v ? 1 : 0;
  if (typeof v === 'string' && v.trim() !== '' && !isNaN(Number(v))) return Number(v);
  throw new Error(`expected a number, got ${pyStr(v)}`);
};

const eq = (a: Val, b: Val): boolean => {
  if (Array.isArray(a) && Array.isArray(b)) {
    return a.length === b.length && a.every((x, i) => eq(x, b[i]));
  }
  if (isDict(a) && isDict(b)) {
    if (a.map.size !== b.map.size) return false;
    for (const [k, v] of a.map) {
      if (!b.map.has(k) || !eq(v, b.map.get(k)!)) return false;
    }
    return true;
  }
  return a === b;
};

const pyRange = (args: Val[]): Val[] => {
  const nums = args.map(num);
  if (nums.length === 0 || nums.length > 3) throw new Error('range() takes 1 to 3 integer arguments');
  const start = nums.length === 1 ? 0 : nums[0];
  const stop = nums.length === 1 ? nums[0] : nums[1];
  const step = nums.length === 3 ? nums[2] : 1;
  if (step === 0) throw new Error('range() step cannot be 0');
  if (Math.abs((stop - start) / step) > 20000) throw new Error('range too large (max 20000)');
  const out: Val[] = [];
  for (let k = start; step > 0 ? k < stop : k > stop; k += step) out.push(k);
  return out;
};

const toIterable = (v: Val, context = 'expression'): Val[] => {
  if (Array.isArray(v)) return v;
  if (typeof v === 'string') return v.split('');
  if (isDict(v)) return [...v.map.keys()];
  throw new Error(`${context} is not iterable`);
};

function sliceSeq<T>(seq: T[], sIdx: number | null, eIdx: number | null, step: number): T[] {
  if (step === 0) throw new Error('slice step cannot be zero');
  const n = seq.length;
  const clampBound = (x: number, defNeg: number, defPos: number) => {
    let idx = x < 0 ? x + n : x;
    if (step > 0) {
      if (idx < 0) idx = 0;
      if (idx > n) idx = n;
    } else {
      if (idx < defNeg) idx = defNeg;
      if (idx >= defPos) idx = defPos - 1;
    }
    return idx;
  };
  const start = sIdx === null ? (step > 0 ? 0 : n - 1) : clampBound(Math.trunc(sIdx), -1, n);
  const stop = eIdx === null ? (step > 0 ? n : -1) : clampBound(Math.trunc(eIdx), -1, n);
  const out: T[] = [];
  if (step > 0) {
    for (let k = start; k < stop; k += step) out.push(seq[k]);
  } else {
    for (let k = start; k > stop; k += step) out.push(seq[k]);
  }
  return out;
}

const MATH_MOD: Record<string, ((...args: Val[]) => Val) | number> = {
  pi: Math.PI,
  e: Math.E,
  tau: Math.PI * 2,
  sqrt: (a) => { const n = num(a); if (n < 0) throw new Error('math domain error'); return Math.sqrt(n); },
  pow: (a, b) => Math.pow(num(a), num(b)),
  floor: (a) => Math.floor(num(a)),
  ceil: (a) => Math.ceil(num(a)),
  fabs: (a) => Math.abs(num(a)),
  sin: (a) => Math.sin(num(a)),
  cos: (a) => Math.cos(num(a)),
  tan: (a) => Math.tan(num(a)),
  asin: (a) => Math.asin(num(a)),
  acos: (a) => Math.acos(num(a)),
  atan: (a) => Math.atan(num(a)),
  log: (a, base) => base === undefined ? Math.log(num(a)) : Math.log(num(a)) / Math.log(num(base)),
  log10: (a) => Math.log10(num(a)),
  log2: (a) => Math.log2(num(a)),
  exp: (a) => Math.exp(num(a)),
  radians: (a) => (num(a) * Math.PI) / 180,
  degrees: (a) => (num(a) * 180) / Math.PI,
  factorial: (a) => {
    const n = Math.trunc(num(a));
    if (n < 0 || n > 170) throw new Error('factorial argument out of range (0..170)');
    let r = 1;
    for (let k = 2; k <= n; k++) r *= k;
    return r;
  },
  gcd: (a, b) => {
    let x = Math.abs(Math.trunc(num(a))), y = Math.abs(Math.trunc(num(b)));
    while (y !== 0) { const t = y; y = x % y; x = t; }
    return x;
  },
};

const RANDOM_MOD: Record<string, (...args: Val[]) => Val> = {
  random: () => Math.random(),
  randint: (a, b) => {
    const lo = Math.ceil(num(a)), hi = Math.floor(num(b));
    if (lo > hi) throw new Error('empty range for randint()');
    return Math.floor(Math.random() * (hi - lo + 1)) + lo;
  },
  choice: (seq) => {
    const arr = toIterable(seq, 'random.choice');
    if (!arr.length) throw new Error('cannot choose from an empty sequence');
    return arr[Math.floor(Math.random() * arr.length)];
  },
  shuffle: (seq) => {
    if (!Array.isArray(seq)) throw new Error('random.shuffle() expects a list');
    for (let k = seq.length - 1; k > 0; k--) {
      const j = Math.floor(Math.random() * (k + 1));
      [seq[k], seq[j]] = [seq[j], seq[k]];
    }
    return null;
  },
};

// ---- runner factory with full expression & statement support ----
export function runPython(source: string, opts: PyRunOptions = {}): PyResult {
  const output: string[] = [];
  let lineBuf = '';
  const globalEnv = new Map<string, Val>();
  const funcs = new Map<string, PyFunc>();
  const importedModules = new Map<string, Record<string, ((...args: Val[]) => Val) | number>>();
  const importedNames = new Map<string, ((...args: Val[]) => Val) | number>();
  const inputs = opts.inputs ?? [];
  let inputCursor = 0;
  let steps = 0;
  let callDepth = 0;

  const tick = () => { if (++steps > 60000) throw new Error('stopped: too many steps (loop limit)'); };

  const writeOut = (text: string, end = '\n') => {
    const full = lineBuf + text + end;
    lineBuf = '';
    const chunks = full.split('\n');
    const trailing = chunks.pop() ?? '';
    for (const ln of chunks) {
      if (output.length < 500) output.push(ln);
      else if (output.length === 500) output.push('… output truncated at 500 lines');
    }
    lineBuf = trailing;
  };
  const flushBuf = () => {
    if (lineBuf !== '' && output.length < 500) {
      output.push(lineBuf);
      lineBuf = '';
    }
  };

  const lines: Line[] = [];
  const rawLines = joinLogicalLines(source);
  rawLines.forEach(({ text, n }) => {
    const noComment = stripComment(text);
    if (!noComment.trim()) return;
    if (noComment.includes('\t')) throw new Error(`line ${n}: use spaces, not tabs`);
    lines.push({ indent: noComment.length - noComment.trimStart().length, text: noComment.trim(), n });
  });

  function readInput(promptVal?: Val): string {
    const promptStr = promptVal === undefined ? '' : pyStr(promptVal);
    if (inputCursor < inputs.length) {
      const val = inputs[inputCursor++];
      writeOut(`${promptStr}${val}`, '\n');
      return val;
    }
    if (opts.interactive) {
      flushBuf();
      throw new NeedInputSignal(promptStr, inputCursor);
    }
    throw new Error(`input() requested ("${promptStr || 'stdin'}") with no input available`);
  }

  function evalExpr(src: string, env: Map<string, Val>): Val {
    let i = 0;
    const skip = () => { while (i < src.length && /\s/.test(src[i])) i++; };
    const peekIs = (s: string) => { skip(); return src.startsWith(s, i); };
    const eatIs = (s: string) => { if (peekIs(s)) { i += s.length; return true; } return false; };
    const isWordBoundary = (pos: number) => pos >= src.length || !/[a-zA-Z0-9_]/.test(src[pos]);

    function callBuiltinOrUser(name: string, posArgs: Val[], kwArgs: Record<string, Val>): Val {
      if (importedNames.has(name)) {
        const entry = importedNames.get(name)!;
        if (typeof entry === 'function') return entry(...posArgs);
        return entry;
      }
      if (funcs.has(name)) {
        return invokeUserFunc(funcs.get(name)!, posArgs, kwArgs, name);
      }
      switch (name) {
        case 'input': return readInput(posArgs[0]);
        case 'print': {
          const sep = 'sep' in kwArgs ? pyStr(kwArgs.sep) : ' ';
          const end = 'end' in kwArgs ? pyStr(kwArgs.end) : '\n';
          writeOut(posArgs.map(pyStr).join(sep), end);
          return null;
        }
        case 'len': {
          const x = posArgs[0];
          if (Array.isArray(x) || typeof x === 'string') return x.length;
          if (isDict(x)) return x.map.size;
          throw new Error('len() needs a list, string or dict');
        }
        case 'abs': return Math.abs(num(posArgs[0]));
        case 'int': {
          const base = posArgs[1] !== undefined ? Math.trunc(num(posArgs[1])) : 10;
          if (typeof posArgs[0] === 'string') {
            const parsed = parseInt(posArgs[0].trim(), base);
            if (Number.isNaN(parsed)) throw new Error(`invalid literal for int(): '${posArgs[0]}'`);
            return parsed;
          }
          return Math.trunc(num(posArgs[0]));
        }
        case 'float': return num(posArgs[0]);
        case 'str': return posArgs.length ? pyStr(posArgs[0]) : '';
        case 'bool': return truthy(posArgs[0] ?? false);
        case 'type': {
          const v = posArgs[0];
          if (v === null) return "<class 'NoneType'>";
          if (typeof v === 'boolean') return "<class 'bool'>";
          if (typeof v === 'number') return Number.isInteger(v) ? "<class 'int'>" : "<class 'float'>";
          if (typeof v === 'string') return "<class 'str'>";
          if (Array.isArray(v)) return "<class 'list'>";
          return "<class 'dict'>";
        }
        case 'round': return posArgs.length > 1 ? Number(num(posArgs[0]).toFixed(Math.floor(num(posArgs[1])))) : Math.round(num(posArgs[0]));
        case 'pow': return Math.pow(num(posArgs[0]), num(posArgs[1]));
        case 'min': { const xs: Val[] = posArgs.length === 1 && Array.isArray(posArgs[0]) ? posArgs[0] : posArgs; if (!xs.length) throw new Error('min() arg is an empty sequence'); return xs.reduce<number>((m, v) => Math.min(m, num(v)), Infinity); }
        case 'max': { const xs: Val[] = posArgs.length === 1 && Array.isArray(posArgs[0]) ? posArgs[0] : posArgs; if (!xs.length) throw new Error('max() arg is an empty sequence'); return xs.reduce<number>((m, v) => Math.max(m, num(v)), -Infinity); }
        case 'sum': { const xs = toIterable(posArgs[0], 'sum()'); return xs.reduce<number>((s, v) => s + num(v), num(posArgs[1] ?? 0)); }
        case 'range': return pyRange(posArgs);
        case 'list': return posArgs.length === 0 ? [] : [...toIterable(posArgs[0], 'list()')];
        case 'tuple': return posArgs.length === 0 ? [] : [...toIterable(posArgs[0], 'tuple()')];
        case 'dict': return mkDict();
        case 'enumerate': {
          const start = posArgs[1] !== undefined ? Math.trunc(num(posArgs[1])) : 0;
          return toIterable(posArgs[0], 'enumerate()').map((item, k) => [start + k, item]);
        }
        case 'zip': {
          const iters = posArgs.map(x => toIterable(x, 'zip()'));
          if (!iters.length) return [];
          const len = Math.min(...iters.map(x => x.length));
          return Array.from({ length: len }, (_, k) => iters.map(it => it[k]));
        }
        case 'reversed': return [...toIterable(posArgs[0], 'reversed()')].reverse();
        case 'any': return toIterable(posArgs[0], 'any()').some(truthy);
        case 'all': return toIterable(posArgs[0], 'all()').every(truthy);
        case 'sorted': {
          const arr = [...toIterable(posArgs[0], 'sorted()')];
          const rev = truthy(kwArgs.reverse ?? false);
          arr.sort((x, y) => {
            if (typeof x === 'number' && typeof y === 'number') return rev ? y - x : x - y;
            return rev ? pyStr(y).localeCompare(pyStr(x)) : pyStr(x).localeCompare(pyStr(y));
          });
          return arr;
        }
        case 'ord': {
          const s = pyStr(posArgs[0]);
          if (s.length !== 1) throw new Error('ord() expected a character');
          return s.charCodeAt(0);
        }
        case 'chr': return String.fromCharCode(Math.trunc(num(posArgs[0])));
        case 'bin': { const n = Math.trunc(num(posArgs[0])); return (n < 0 ? '-' : '') + '0b' + Math.abs(n).toString(2); }
        case 'hex': { const n = Math.trunc(num(posArgs[0])); return (n < 0 ? '-' : '') + '0x' + Math.abs(n).toString(16); }
        case 'oct': { const n = Math.trunc(num(posArgs[0])); return (n < 0 ? '-' : '') + '0o' + Math.abs(n).toString(8); }
        default: throw new Error(`'${name}' is not available in this sandbox`);
      }
    }

    function callMethod(target: Val, method: string, args: Val[]): Val {
      if (typeof target === 'string') {
        switch (method) {
          case 'upper': return target.toUpperCase();
          case 'lower': return target.toLowerCase();
          case 'title': return target.replace(/\b\w/g, c => c.toUpperCase());
          case 'strip': return args[0] ? target.replace(new RegExp(`^[${escapeRe(pyStr(args[0]))}]+|[${escapeRe(pyStr(args[0]))}]+$`, 'g'), '') : target.trim();
          case 'split': return args[0] === undefined ? target.trim().split(/\s+/).filter(Boolean) : target.split(pyStr(args[0]));
          case 'join': return toIterable(args[0], 'str.join()').map(pyStr).join(target);
          case 'replace': return target.split(pyStr(args[0])).join(pyStr(args[1]));
          case 'startswith': return target.startsWith(pyStr(args[0]));
          case 'endswith': return target.endsWith(pyStr(args[0]));
          case 'find': return target.indexOf(pyStr(args[0]));
          case 'count': {
            const sub = pyStr(args[0]);
            if (!sub) return target.length + 1;
            return target.split(sub).length - 1;
          }
          case 'isdigit': return /^\d+$/.test(target);
          case 'isalpha': return /^[A-Za-z]+$/.test(target);
          default: throw new Error(`'str' object has no method '${method}'`);
        }
      }
      if (Array.isArray(target)) {
        switch (method) {
          case 'append': target.push(args[0] ?? null); return null;
          case 'extend': target.push(...toIterable(args[0], 'extend()')); return null;
          case 'insert': {
            let idx = Math.trunc(num(args[0]));
            if (idx < 0) idx = Math.max(0, target.length + idx);
            target.splice(idx, 0, args[1] ?? null);
            return null;
          }
          case 'pop': {
            if (!target.length) throw new Error('pop from empty list');
            if (args[0] === undefined) return target.pop()!;
            let idx = Math.trunc(num(args[0]));
            if (idx < 0) idx += target.length;
            if (idx < 0 || idx >= target.length) throw new Error('pop index out of range');
            return target.splice(idx, 1)[0];
          }
          case 'remove': {
            const idx = target.findIndex(x => eq(x, args[0]));
            if (idx === -1) throw new Error('list.remove(x): x not in list');
            target.splice(idx, 1);
            return null;
          }
          case 'clear': target.length = 0; return null;
          case 'reverse': target.reverse(); return null;
          case 'sort': target.sort((x, y) => (typeof x === 'number' && typeof y === 'number' ? x - y : pyStr(x).localeCompare(pyStr(y)))); return null;
          case 'count': return target.filter(x => eq(x, args[0])).length;
          case 'index': {
            const idx = target.findIndex(x => eq(x, args[0]));
            if (idx === -1) throw new Error('item is not in list');
            return idx;
          }
          case 'copy': return [...target];
          default: throw new Error(`'list' object has no method '${method}'`);
        }
      }
      if (isDict(target)) {
        switch (method) {
          case 'get': {
            const k = pyStr(args[0]);
            return target.map.has(k) ? target.map.get(k)! : (args[1] ?? null);
          }
          case 'keys': return [...target.map.keys()];
          case 'values': return [...target.map.values()];
          case 'items': {
            const out: Val[] = [];
            target.map.forEach((v, k) => out.push([k, v]));
            return out;
          }
          case 'pop': {
            const k = pyStr(args[0]);
            if (target.map.has(k)) { const v = target.map.get(k)!; target.map.delete(k); return v; }
            if (args.length > 1) return args[1];
            throw new Error(`KeyError: '${k}'`);
          }
          case 'clear': target.map.clear(); return null;
          default: throw new Error(`'dict' object has no method '${method}'`);
        }
      }
      throw new Error(`object has no attribute '${method}'`);
    }

    function parseCallArgs(): { pos: Val[]; kw: Record<string, Val> } {
      const pos: Val[] = [];
      const kw: Record<string, Val> = {};
      skip();
      if (!eatIs(')')) {
        for (;;) {
          skip();
          const save = i;
          const kwM = /^([a-zA-Z_][a-zA-Z0-9_]*)\s*=[^=]/.exec(src.slice(i));
          if (kwM) {
            i += kwM[1].length;
            skip();
            eatIs('=');
            kw[kwM[1]] = ternaryExpr();
          } else {
            i = save;
            pos.push(ternaryExpr());
          }
          skip();
          if (eatIs(')')) break;
          if (!eatIs(',')) throw new Error('expected , in call');
        }
      }
      return { pos, kw };
    }

    function applyPostfix(base: Val): Val {
      let v = base;
      for (;;) {
        skip();
        if (src[i] === '[') {
          i++;
          skip();
          // Check slice vs index
          const firstEmpty = peekIs(':');
          let firstExpr: Val = null;
          if (!firstEmpty) firstExpr = ternaryExpr();
          skip();
          if (eatIs(':')) {
            skip();
            let secondExpr: Val = null;
            if (!peekIs(':') && !peekIs(']')) secondExpr = ternaryExpr();
            skip();
            let stepExpr: Val = 1;
            if (eatIs(':')) {
              skip();
              if (!peekIs(']')) stepExpr = ternaryExpr();
            }
            skip();
            if (!eatIs(']')) throw new Error('missing ]');
            const sNum = firstExpr === null ? null : num(firstExpr);
            const eNum = secondExpr === null ? null : num(secondExpr);
            const stepNum = Math.trunc(num(stepExpr));
            if (Array.isArray(v)) v = sliceSeq(v, sNum, eNum, stepNum);
            else if (typeof v === 'string') v = sliceSeq(v.split(''), sNum, eNum, stepNum).join('');
            else throw new Error('object does not support slicing');
          } else {
            if (!eatIs(']')) throw new Error('missing ]');
            if (isDict(v)) {
              const key = pyStr(firstExpr);
              if (!v.map.has(key)) throw new Error(`KeyError: '${key}'`);
              v = v.map.get(key)!;
            } else if (Array.isArray(v) || typeof v === 'string') {
              let k = Math.floor(num(firstExpr));
              if (k < 0) k += v.length;
              const item = Array.isArray(v) ? v[k] : v[k];
              if (item === undefined) throw new Error('index out of range');
              v = item;
            } else throw new Error('object is not subscriptable');
          }
        } else if (src[i] === '.') {
          i++;
          const mem = /^[a-zA-Z_][a-zA-Z0-9_]*/.exec(src.slice(i));
          if (!mem) throw new Error('expected attribute name after .');
          i += mem[0].length;
          skip();
          if (eatIs('(')) {
            const { pos } = parseCallArgs();
            v = callMethod(v, mem[0], pos);
          } else {
            throw new Error(`unsupported attribute access .${mem[0]}`);
          }
        } else break;
      }
      return v;
    }

    function atom(): Val {
      skip();
      if (eatIs('(')) {
        skip();
        if (eatIs(')')) return applyPostfix([]);
        const first = ternaryExpr();
        skip();
        if (eatIs(',')) {
          const items: Val[] = [first];
          skip();
          if (!eatIs(')')) {
            for (;;) {
              items.push(ternaryExpr());
              skip();
              if (eatIs(')')) break;
              if (!eatIs(',')) throw new Error('expected , in tuple');
              skip();
              if (eatIs(')')) break;
            }
          }
          return applyPostfix(items);
        }
        if (!eatIs(')')) throw new Error('missing )');
        return applyPostfix(first);
      }

      if (src[i] === '[') {
        i++;
        const items: Val[] = [];
        skip();
        if (!eatIs(']')) {
          // Capture text to support list comprehension: [expr for var in iter (if cond)?]
          const startPos = i;
          let depth = 0, q: string | null = null, forPos = -1;
          for (let k = startPos; k < src.length; k++) {
            const ch = src[k];
            if (q) { if (ch === q && src[k - 1] !== '\\') q = null; continue; }
            if (ch === '"' || ch === "'") { q = ch; continue; }
            if ('([{'.includes(ch)) depth++;
            if (')]}'.includes(ch)) {
              if (depth === 0 && ch === ']') {
                const inside = src.slice(startPos, k);
                const cm = /^(.+?)\s+for\s+([a-zA-Z_]\w*)\s+in\s+(.+?)(?:\s+if\s+(.+))?$/.exec(inside);
                if (cm) {
                  forPos = k;
                  i = k + 1;
                  const iter = toIterable(evalExpr(cm[3], env), 'comprehension');
                  const compEnv = new Map(env);
                  const out: Val[] = [];
                  for (const val of iter) {
                    tick();
                    compEnv.set(cm[2], val);
                    if (!cm[4] || truthy(evalExpr(cm[4], compEnv))) out.push(evalExpr(cm[1], compEnv));
                  }
                  return applyPostfix(out);
                }
                break;
              }
              depth--;
            }
          }
          if (forPos === -1) {
            for (;;) {
              items.push(ternaryExpr());
              skip();
              if (eatIs(']')) break;
              if (!eatIs(',')) throw new Error('expected , in list');
              skip();
              if (eatIs(']')) break;
            }
          }
        }
        return applyPostfix(items);
      }

      if (src[i] === '{') {
        i++;
        const dict = mkDict();
        skip();
        if (!eatIs('}')) {
          for (;;) {
            const k = pyStr(ternaryExpr());
            skip();
            if (!eatIs(':')) throw new Error('expected : in dict');
            const v = ternaryExpr();
            dict.map.set(k, v);
            skip();
            if (eatIs('}')) break;
            if (!eatIs(',')) throw new Error('expected , in dict');
            skip();
            if (eatIs('}')) break;
          }
        }
        return applyPostfix(dict);
      }

      if (src[i] === '"' || src[i] === "'") {
        const q = src[i++];
        let s = '';
        while (i < src.length && src[i] !== q) {
          if (src[i] === '\\' && i + 1 < src.length) {
            i++;
            s += src[i] === 'n' ? '\n' : src[i] === 't' ? '\t' : src[i];
            i++;
          } else s += src[i++];
        }
        if (i >= src.length) throw new Error('unterminated string');
        i++;
        return applyPostfix(s);
      }

      if (src[i] === 'f' && (src[i + 1] === '"' || src[i + 1] === "'")) {
        i++;
        const q = src[i++];
        let s = '';
        while (i < src.length && src[i] !== q) {
          if (src[i] === '{') {
            i++;
            let depth = 1, inner = '';
            while (i < src.length && depth > 0) {
              if (src[i] === '{') depth++;
              if (src[i] === '}') { depth--; if (depth === 0) break; }
              inner += src[i++];
            }
            if (depth !== 0) throw new Error('unterminated f-string {…}');
            i++;
            // Optional simple format spec :.2f
            const fm = /^(.+?):\.(\d+)f$/.exec(inner.trim());
            if (fm) s += num(evalExpr(fm[1], env)).toFixed(Number(fm[2]));
            else s += pyStr(evalExpr(inner, env));
          } else s += src[i++];
        }
        if (i >= src.length) throw new Error('unterminated f-string');
        i++;
        return applyPostfix(s);
      }

      const nm = /^[a-zA-Z_][a-zA-Z0-9_]*/.exec(src.slice(i));
      if (nm) {
        i += nm[0].length;
        const name = nm[0];
        if (name === 'True') return true;
        if (name === 'False') return false;
        if (name === 'None') return null;

        skip();
        if (importedModules.has(name) && src[i] === '.') {
          i++;
          const mem = /^[a-zA-Z_][a-zA-Z0-9_]*/.exec(src.slice(i));
          if (!mem) throw new Error(`expected attribute after ${name}.`);
          i += mem[0].length;
          const mod = importedModules.get(name)!;
          if (!(mem[0] in mod)) throw new Error(`module '${name}' has no attribute '${mem[0]}'`);
          const val = mod[mem[0]];
          skip();
          if (eatIs('(')) {
            const { pos } = parseCallArgs();
            if (typeof val !== 'function') throw new Error(`'${name}.${mem[0]}' is not callable`);
            return applyPostfix(val(...pos));
          }
          return typeof val === 'number' ? val : (() => { throw new Error(`'${name}.${mem[0]}' requires ()`); })();
        }

        if (eatIs('(')) {
          const { pos, kw } = parseCallArgs();
          return applyPostfix(callBuiltinOrUser(name, pos, kw));
        }

        if (!env.has(name)) {
          if (importedNames.has(name) && typeof importedNames.get(name) === 'number') {
            return importedNames.get(name) as number;
          }
          throw new Error(`name '${name}' is not defined`);
        }
        return applyPostfix(env.get(name)!);
      }

      const nu = /^[0-9]+(\.[0-9]+)?/.exec(src.slice(i));
      if (nu) { i += nu[0].length; return Number(nu[0]); }
      throw new Error(`unexpected token near "${src.slice(i, i + 12)}"`);
    }

    function unary(): Val {
      skip();
      if (eatIs('-')) return -num(unary());
      if (eatIs('+')) return num(unary());
      return atom();
    }

    function power(): Val {
      let v = unary();
      skip();
      if (eatIs('**')) v = Math.pow(num(v), num(power()));
      return v;
    }

    function mul(): Val {
      let v = power();
      for (;;) {
        skip();
        if (src.startsWith('//', i)) { i += 2; const r = num(power()); if (r === 0) throw new Error('integer division by zero'); v = Math.floor(num(v) / r); }
        else if (src[i] === '*') {
          i++;
          const r = power();
          v = typeof v === 'string' && typeof r === 'number' ? v.repeat(Math.max(0, Math.floor(r)))
            : typeof r === 'string' && typeof v === 'number' ? r.repeat(Math.max(0, Math.floor(v)))
            : Array.isArray(v) && typeof r === 'number' ? Array.from({ length: Math.max(0, Math.floor(r)) }, () => v).flat()
            : num(v) * num(r);
        } else if (src[i] === '/') {
          i++; const r = num(power()); if (r === 0) throw new Error('division by zero'); v = num(v) / r;
        } else if (src[i] === '%') {
          i++; const r = power(); const d = num(r); if (d === 0) throw new Error('modulo by zero');
          const n = num(v); v = ((n % d) + d) % d;
        } else break;
      }
      return v;
    }

    function add(): Val {
      let v = mul();
      for (;;) {
        skip();
        if (src[i] === '+') {
          i++;
          const r = mul();
          if (Array.isArray(v) && Array.isArray(r)) v = [...v, ...r];
          else if (typeof v === 'string' || typeof r === 'string') v = pyStr(v) + pyStr(r);
          else v = num(v) + num(r);
        } else if (src[i] === '-') { i++; v = num(v) - num(mul()); }
        else break;
      }
      return v;
    }

    function cmp(): Val {
      let v = add();
      for (;;) {
        skip();
        const two = src.slice(i, i + 2);
        if (two === '==' || two === '!=' || two === '<=' || two === '>=') {
          i += 2;
          const r = add();
          v = two === '==' ? eq(v, r) : two === '!=' ? !eq(v, r) : two === '<=' ? num(v) <= num(r) : num(v) >= num(r);
        } else if (src[i] === '<') { i++; v = num(v) < num(add()); }
        else if (src[i] === '>') { i++; v = num(v) > num(add()); }
        else if (src.startsWith('not in', i) && isWordBoundary(i + 6)) {
          i += 6;
          const r = add();
          v = !(Array.isArray(r) ? r.some(x => eq(x, v)) : typeof r === 'string' ? r.includes(pyStr(v)) : isDict(r) ? r.map.has(pyStr(v)) : false);
        } else if (src.startsWith('in', i) && (src[i + 2] === ' ' || src[i + 2] === '(' || src[i + 2] === '[')) {
          i += 2;
          const r = add();
          v = Array.isArray(r) ? r.some(x => eq(x, v)) : typeof r === 'string' ? r.includes(pyStr(v)) : isDict(r) ? r.map.has(pyStr(v)) : false;
        } else break;
      }
      return v;
    }

    function notE(): Val {
      skip();
      if (src.startsWith('not', i) && (src[i + 3] === ' ' || src[i + 3] === '(')) {
        i += 3;
        return !truthy(notE());
      }
      return cmp();
    }

    function andE(): Val {
      let v = notE();
      while (peekIs('and') && (src[i + 3] === ' ' || src[i + 3] === '(')) {
        i += 3;
        const r = notE();
        v = truthy(v) ? r : v;
      }
      return v;
    }

    function orExpr(): Val {
      let v = andE();
      while (peekIs('or') && (src[i + 2] === ' ' || src[i + 2] === '(')) {
        i += 2;
        const r = andE();
        v = truthy(v) ? v : r;
      }
      return v;
    }

    function ternaryExpr(): Val {
      let v = orExpr();
      skip();
      if (src.startsWith('if', i) && (src[i + 2] === ' ' || src[i + 2] === '(')) {
        i += 2;
        const cond = orExpr();
        skip();
        if (!src.startsWith('else', i) || !(src[i + 4] === ' ' || src[i + 4] === '(')) {
          throw new Error('ternary expression expects else');
        }
        i += 4;
        const alt = ternaryExpr();
        v = truthy(cond) ? v : alt;
      }
      return v;
    }

    const out = ternaryExpr();
    skip();
    if (i < src.length) throw new Error(`unexpected "${src.slice(i, i + 10)}"`);
    return out;
  }

  function invokeUserFunc(fn: PyFunc, posArgs: Val[], kwArgs: Record<string, Val>, fnName: string): Val {
    if (++callDepth > 64) throw new Error(`RecursionError: maximum depth exceeded in '${fnName}'`);
    const localEnv = new Map(fn.closure);
    fn.params.forEach((p, idx) => {
      if (p.name in kwArgs) localEnv.set(p.name, kwArgs[p.name]);
      else if (idx < posArgs.length) localEnv.set(p.name, posArgs[idx]);
      else if (p.def !== undefined) localEnv.set(p.name, evalExpr(p.def, localEnv));
      else throw new Error(`${fnName}() missing required argument: '${p.name}'`);
    });
    try {
      let p = fn.bodyStart;
      while (p < fn.bodyEnd) p = execBlock(p, fn.bodyIndent, localEnv);
      return null;
    } catch (sig) {
      if (sig instanceof ReturnSignal) return sig.value;
      throw sig;
    } finally {
      callDepth--;
    }
  }

  function assignTarget(targetStr: string, rhs: Val, op: string, env: Map<string, Val>, lineNum: number) {
    const clean = targetStr.trim();
    // Subscript assignment: a[idx] = val
    const subM = /^([a-zA-Z_]\w*)\[(.+)\]$/.exec(clean);
    if (subM) {
      const container = env.get(subM[1]);
      if (!container) throw new Error(`line ${lineNum}: '${subM[1]}' is not defined`);
      const keyVal = evalExpr(subM[2], env);
      if (isDict(container)) {
        const k = pyStr(keyVal);
        if (op === '=') container.map.set(k, rhs);
        else container.map.set(k, applyAug(op, container.map.get(k), rhs, lineNum, clean));
        return;
      }
      if (Array.isArray(container)) {
        let idx = Math.trunc(num(keyVal));
        if (idx < 0) idx += container.length;
        if (idx < 0 || idx >= container.length) throw new Error(`line ${lineNum}: list assignment index out of range`);
        container[idx] = op === '=' ? rhs : applyAug(op, container[idx], rhs, lineNum, clean);
        return;
      }
      throw new Error(`line ${lineNum}: target does not support item assignment`);
    }
    // Tuple / multiple unpacking: a, b = 1, 2
    if (clean.includes(',') && op === '=') {
      const vars = clean.split(',').map(x => x.trim());
      const items = toIterable(rhs, 'unpack');
      if (items.length !== vars.length) throw new Error(`line ${lineNum}: expected ${vars.length} values to unpack, got ${items.length}`);
      vars.forEach((vName, idx) => env.set(vName, items[idx]));
      return;
    }
    if (op === '=') { env.set(clean, rhs); return; }
    if (!env.has(clean)) throw new Error(`line ${lineNum}: '${clean}' is not defined`);
    env.set(clean, applyAug(op, env.get(clean)!, rhs, lineNum, clean));
  }

  function execBlock(pos: number, indent: number, env: Map<string, Val>): number {
    while (pos < lines.length && lines[pos].indent >= indent) {
      tick();
      const L = lines[pos];
      if (L.indent > indent) throw new Error(`line ${L.n}: unexpected indent`);
      const t = L.text;

      if (/^(class|try|with|lambda)\b/.test(t)) {
        throw new Error(`line ${L.n}: '${t.split(/\s/)[0]}' is not supported in this sandbox`);
      }

      // Safe module imports: import math | import random | from math import sqrt, pi
      const impM = /^import\s+(math|random)$/.exec(t);
      if (impM) {
        importedModules.set(impM[1], impM[1] === 'math' ? MATH_MOD : RANDOM_MOD);
        pos++; continue;
      }
      const fromImpM = /^from\s+(math|random)\s+import\s+(.+)$/.exec(t);
      if (fromImpM) {
        const mod = fromImpM[1] === 'math' ? MATH_MOD : RANDOM_MOD;
        for (const item of fromImpM[2].split(',').map(x => x.trim()).filter(Boolean)) {
          if (item === '*') Object.entries(mod).forEach(([k, v]) => importedNames.set(k, v));
          else if (item in mod) importedNames.set(item, mod[item]);
          else throw new Error(`line ${L.n}: cannot import '${item}' from '${fromImpM[1]}'`);
        }
        pos++; continue;
      }
      if (/^(import|from)\b/.test(t)) {
        throw new Error(`line ${L.n}: only 'math' and 'random' modules are available in this sandbox`);
      }

      if (t === 'pass') { pos++; continue; }
      if (t === 'break') throw new BreakSignal();
      if (t === 'continue') throw new ContinueSignal();
      if (t === 'return' || t.startsWith('return ')) {
        const expr = t.slice(6).trim();
        throw new ReturnSignal(expr ? evalExpr(expr, env) : null);
      }

      // def name(params):
      const defM = /^def\s+([a-zA-Z_]\w*)\s*\(([^)]*)\)\s*:\s*$/.exec(t);
      if (defM) {
        const bStart = pos + 1;
        if (bStart >= lines.length || lines[bStart].indent <= indent) throw new Error(`line ${L.n}: def needs an indented body`);
        const bIndent = lines[bStart].indent;
        let bEnd = bStart;
        while (bEnd < lines.length && lines[bEnd].indent >= bIndent) bEnd = skipToLineEnd(bEnd, bIndent);
        const params = defM[2].trim()
          ? splitArgs(defM[2]).map(raw => {
              const eqIdx = raw.indexOf('=');
              return eqIdx === -1 ? { name: raw.trim() } : { name: raw.slice(0, eqIdx).trim(), def: raw.slice(eqIdx + 1).trim() };
            })
          : [];
        funcs.set(defM[1], { params, bodyStart: bStart, bodyEnd: bEnd, bodyIndent: bIndent, closure: env });
        pos = bEnd; continue;
      }

      // while cond:
      const whileM = /^while\s+(.+):\s*$/.exec(t);
      if (whileM) {
        const bStart = pos + 1;
        if (bStart >= lines.length || lines[bStart].indent <= indent) throw new Error(`line ${L.n}: while needs an indented body`);
        const bIndent = lines[bStart].indent;
        let bEnd = bStart;
        while (bEnd < lines.length && lines[bEnd].indent >= bIndent) bEnd = skipToLineEnd(bEnd, bIndent);
        while (truthy(evalExpr(whileM[1], env))) {
          tick();
          try {
            let p = bStart;
            while (p < bEnd) p = execBlock(p, bIndent, env);
          } catch (sig) {
            if (sig instanceof ContinueSignal) continue;
            if (sig instanceof BreakSignal) break;
            throw sig;
          }
        }
        pos = bEnd; continue;
      }

      // for var[, var2] in iterable:
      const forM = /^for\s+([a-zA-Z_]\w*(?:\s*,\s*[a-zA-Z_]\w*)*)\s+in\s+(.+):\s*$/.exec(t);
      if (forM) {
        const bStart = pos + 1;
        if (bStart >= lines.length || lines[bStart].indent <= indent) throw new Error(`line ${L.n}: for needs an indented body`);
        const bIndent = lines[bStart].indent;
        let bEnd = bStart;
        while (bEnd < lines.length && lines[bEnd].indent >= bIndent) bEnd = skipToLineEnd(bEnd, bIndent);
        const vars = forM[1].split(',').map(x => x.trim());
        const items = toIterable(evalExpr(forM[2], env), `line ${L.n}`);
        for (const item of items) {
          tick();
          if (vars.length === 1) env.set(vars[0], item);
          else {
            const tuple = toIterable(item, `line ${L.n}`);
            if (tuple.length !== vars.length) throw new Error(`line ${L.n}: cannot unpack into ${vars.length} loop variables`);
            vars.forEach((vn, idx) => env.set(vn, tuple[idx]));
          }
          try {
            let p = bStart;
            while (p < bEnd) p = execBlock(p, bIndent, env);
          } catch (sig) {
            if (sig instanceof ContinueSignal) continue;
            if (sig instanceof BreakSignal) break;
            throw sig;
          }
        }
        pos = bEnd; continue;
      }

      // if / elif / else
      const ifM = /^if\s+(.+):\s*$/.exec(t);
      if (ifM) {
        let cursor = pos;
        let handled = false;
        for (;;) {
          const cur = lines[cursor];
          const m = cursor === pos ? ifM : /^(elif|else)\s*(.*):\s*$/.exec(cur.text);
          if (!m) break;
          const isElse = cur.text.startsWith('else');
          const cond = isElse ? true : evalExpr(cursor === pos ? ifM[1] : m[2], env);
          const bStart = cursor + 1;
          if (bStart >= lines.length || lines[bStart].indent <= cur.indent) throw new Error(`line ${cur.n}: needs an indented body`);
          const bIndent = lines[bStart].indent;
          let bEnd = bStart;
          while (bEnd < lines.length && lines[bEnd].indent >= bIndent) bEnd = skipToLineEnd(bEnd, bIndent);
          if (!handled && truthy(cond)) {
            handled = true;
            let p = bStart;
            while (p < bEnd) p = execBlock(p, bIndent, env);
          }
          cursor = bEnd;
          if (cursor >= lines.length || lines[cursor].indent !== indent) break;
          if (!/^(elif|else)\b/.test(lines[cursor].text)) break;
          if (isElse) break;
        }
        pos = cursor; continue;
      }

      // assignment (single, tuple, subscript, or augmented)
      const am = findTopAssignment(t);
      if (am) {
        const rhsExpr = am.op === '=' && am.rhs.includes(',') && !isWrapped(am.rhs) ? `(${am.rhs})` : am.rhs;
        const rhs = evalExpr(rhsExpr, env);
        assignTarget(am.lhs, rhs, am.op, env, L.n);
        pos++; continue;
      }

      // Standalone expression statement (e.g., xs.append(5), print(...), func())
      evalExpr(t, env);
      pos++;
    }
    return pos;
  }

  function skipToLineEnd(p: number, indent: number): number {
    let q = p + 1;
    while (q < lines.length && lines[q].indent > indent) q++;
    return q;
  }

  try {
    let p = 0;
    while (p < lines.length) {
      const next = execBlock(p, lines[p].indent, globalEnv);
      if (next === p) break;
      p = next;
      if (p < lines.length && lines[p].indent !== 0) throw new Error(`line ${lines[p].n}: unexpected indent`);
    }
    flushBuf();
    return { output, error: null };
  } catch (e) {
    if (e instanceof NeedInputSignal) {
      flushBuf();
      return { output, error: null, waitingInput: { prompt: e.prompt, index: e.index } };
    }
    flushBuf();
    return { output, error: e instanceof Error ? e.message : String(e) };
  }
}

function applyAug(op: string, cur: Val | undefined, rhs: Val, lineNum: number, name: string): Val {
  if (cur === undefined) throw new Error(`line ${lineNum}: '${name}' is not defined`);
  if (op === '+=' && (typeof cur === 'string' || Array.isArray(cur))) {
    if (Array.isArray(cur) && Array.isArray(rhs)) return [...cur, ...rhs];
    return typeof cur === 'string' ? cur + pyStr(rhs) : cur;
  }
  const c = num(cur), r = num(rhs);
  switch (op) {
    case '+=': return c + r;
    case '-=': return c - r;
    case '*=': return c * r;
    case '/=': return c / r;
    case '//=': return Math.floor(c / r);
    case '%=': return ((c % r) + r) % r;
    case '**=': return Math.pow(c, r);
    default: throw new Error(`line ${lineNum}: unsupported operator ${op}`);
  }
}

function findTopAssignment(line: string): { lhs: string; op: string; rhs: string } | null {
  let depth = 0, q: string | null = null;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (q) { if (ch === q && line[i - 1] !== '\\') q = null; continue; }
    if (ch === '"' || ch === "'") { q = ch; continue; }
    if ('([{'.includes(ch)) depth++;
    if (')]}'.includes(ch)) depth--;
    if (depth !== 0) continue;
    for (const op of ['//=', '**=', '+=', '-=', '*=', '/=', '%=']) {
      if (line.startsWith(op, i)) {
        const lhs = line.slice(0, i).trim();
        const rhs = line.slice(i + op.length).trim();
        if (lhs && rhs) return { lhs, op, rhs };
      }
    }
    if (ch === '=' && line[i + 1] !== '=' && !['!', '<', '>', '='].includes(line[i - 1] ?? '')) {
      const lhs = line.slice(0, i).trim();
      const rhs = line.slice(i + 1).trim();
      if (lhs && rhs && /^[a-zA-Z_][\w\[\],\s]*$/.test(lhs)) return { lhs, op: '=', rhs };
    }
  }
  return null;
}

function isWrapped(s: string): boolean {
  const t = s.trim();
  return (t.startsWith('(') && t.endsWith(')')) || (t.startsWith('[') && t.endsWith(']')) || (t.startsWith('{') && t.endsWith('}'));
}

function escapeRe(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function joinLogicalLines(source: string): { text: string; n: number }[] {
  const raw = source.split('\n');
  const out: { text: string; n: number }[] = [];
  let acc = '', startLine = 1, depth = 0, q: string | null = null;
  raw.forEach((ln, idx) => {
    const clean = stripComment(ln);
    if (!acc) startLine = idx + 1;
    for (let k = 0; k < clean.length; k++) {
      const c = clean[k];
      if (q) { if (c === q && clean[k - 1] !== '\\') q = null; continue; }
      if (c === '"' || c === "'") { q = c; continue; }
      if ('([{'.includes(c)) depth++;
      else if (')]}'.includes(c)) depth = Math.max(0, depth - 1);
    }
    acc = acc ? `${acc} ${clean.trimStart()}` : clean;
    if (depth === 0) {
      out.push({ text: acc, n: startLine });
      acc = '';
      q = null;
    }
  });
  if (acc) out.push({ text: acc, n: startLine });
  return out;
}

function stripComment(line: string): string {
  let q: string | null = null;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (q) { if (c === q && line[i - 1] !== '\\') q = null; }
    else if (c === '"' || c === "'") q = c;
    else if (c === '#') return line.slice(0, i);
  }
  return line;
}

function splitArgs(s: string): string[] {
  const out: string[] = [];
  let depth = 0, q: string | null = null, cur = '';
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) { cur += c; if (c === q && s[i - 1] !== '\\') q = null; continue; }
    if (c === '"' || c === "'") { q = c; cur += c; continue; }
    if ('([{'.includes(c)) depth++;
    if (')]}'.includes(c)) depth--;
    if (c === ',' && depth === 0) { out.push(cur); cur = ''; continue; }
    cur += c;
  }
  if (cur.trim()) out.push(cur);
  return out;
}
