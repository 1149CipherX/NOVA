// Hand-written tokenizer + recursive-descent parser. No eval, no new Function.
// Supports: + - * / % ^ parentheses, unary minus, functions, constants, x variable.

type Tok = { t: 'num'; v: number } | { t: 'id'; v: string } | { t: 'op'; v: string };

const FUNCS: Record<string, (x: number) => number> = {
  sin: Math.sin, cos: Math.cos, tan: Math.tan, asin: Math.asin, acos: Math.acos, atan: Math.atan,
  sqrt: Math.sqrt, abs: Math.abs, log: Math.log10, ln: Math.log, exp: Math.exp,
  floor: Math.floor, ceil: Math.ceil, round: Math.round, sign: Math.sign, sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh,
};
const CONSTS: Record<string, number> = { pi: Math.PI, e: Math.E, tau: Math.PI * 2 };

function tokenize(src: string): Tok[] {
  const out: Tok[] = [];
  let i = 0;
  while (i < src.length) {
    const c = src[i];
    if (/\s/.test(c)) { i++; continue; }
    if (/[0-9.]/.test(c)) {
      let j = i;
      while (j < src.length && /[0-9._]/.test(src[j])) j++;
      const n = Number(src.slice(i, j).replace(/_/g, ''));
      if (isNaN(n)) throw new Error(`Bad number at ${i + 1}`);
      out.push({ t: 'num', v: n }); i = j; continue;
    }
    if (/[a-zA-Z]/.test(c)) {
      let j = i;
      while (j < src.length && /[a-zA-Z0-9]/.test(src[j])) j++;
      out.push({ t: 'id', v: src.slice(i, j).toLowerCase() }); i = j; continue;
    }
    if ('+-*/%^(),'.includes(c)) { out.push({ t: 'op', v: c }); i++; continue; }
    if (c === '×') { out.push({ t: 'op', v: '*' }); i++; continue; }
    if (c === '÷') { out.push({ t: 'op', v: '/' }); i++; continue; }
    if (c === '−') { out.push({ t: 'op', v: '-' }); i++; continue; }
    throw new Error(`Unexpected character "${c}"`);
  }
  return out;
}

export function evaluateExpr(src: string, x = 0): number {
  const toks = tokenize(src);
  let p = 0;
  const peek = () => toks[p];
  const eat = (v?: string) => {
    const t = toks[p];
    if (!t) throw new Error('Unexpected end of expression');
    if (v !== undefined && !(t.t === 'op' && t.v === v)) throw new Error(`Expected "${v}"`);
    p++; return t;
  };

  function parseExpr(): number { // + -
    let v = parseTerm();
    while (peek() && peek().t === 'op' && (peek().v === '+' || peek().v === '-')) {
      const op = eat().v; const r = parseTerm();
      v = op === '+' ? v + r : v - r;
    }
    return v;
  }
  function parseTerm(): number { // * / %
    let v = parseFactor();
    while (peek() && peek().t === 'op' && ('*/%'.includes(peek().v as string)) && (peek().v as string).length === 1) {
      const op = eat().v as string; const r = parseFactor();
      if (op === '*') v *= r; else if (op === '/') v /= r; else v %= r;
    }
    return v;
  }
  function parseFactor(): number { // unary, power (right assoc)
    if (peek() && peek().t === 'op' && peek().v === '-') { eat(); return -parseFactor(); }
    if (peek() && peek().t === 'op' && peek().v === '+') { eat(); return parseFactor(); }
    let v = parseAtom();
    if (peek() && peek().t === 'op' && peek().v === '^') { eat(); v = Math.pow(v, parseFactor()); }
    return v;
  }
  function parseAtom(): number {
    const t = peek();
    if (!t) throw new Error('Unexpected end');
    if (t.t === 'num') { eat(); return t.v; }
    if (t.t === 'op' && t.v === '(') { eat('('); const v = parseExpr(); eat(')'); return v; }
    if (t.t === 'id') {
      eat();
      if (t.v === 'x') return x;
      if (t.v in CONSTS) return CONSTS[t.v];
      if (t.v in FUNCS) { eat('('); const a = parseExpr(); eat(')'); return FUNCS[t.v](a); }
      throw new Error(`Unknown name "${t.v}"`);
    }
    throw new Error('Unexpected token');
  }

  const result = parseExpr();
  if (p < toks.length) throw new Error('Unexpected trailing input');
  return result;
}

export function tryExpr(src: string, x = 0): number | null {
  try { const v = evaluateExpr(src, x); return isFinite(v) ? v : null; } catch { return null; }
}