import katex from 'katex';
import 'katex/dist/katex.min.css';
import { Fragment, useMemo } from 'react';

type Segment =
  | { kind: 'text'; value: string }
  | { kind: 'inline' | 'display'; tex: string };

const SUPER_MAP: Record<string, string> = {
  '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4',
  '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9',
  '⁻': '-', '⁺': '+', 'ⁿ': 'n', 'ᵐ': 'm', 'ᵃ': 'a', 'ᵇ': 'b',
  'ᶜ': 'c', 'ᵈ': 'd', 'ᵉ': 'e', 'ᶠ': 'f', 'ᵍ': 'g', 'ʰ': 'h',
  'ⁱ': 'i', 'ʲ': 'j', 'ᵏ': 'k', 'ˡ': 'l', 'ᵒ': 'o', 'ᵖ': 'p',
  'ʳ': 'r', 'ˢ': 's', 'ᵗ': 't', 'ᵘ': 'u', 'ᵛ': 'v', 'ʷ': 'w',
  'ˣ': 'x', 'ʸ': 'y', 'ᶻ': 'z', '⁽': '(', '⁾': ')',
};
const SUB_MAP: Record<string, string> = {
  '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4',
  '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9',
  '₋': '-', '₊': '+', '₍': '(', '₎': ')',
  'ₐ': 'a', 'ₑ': 'e', 'ₕ': 'h', 'ᵢ': 'i', 'ⱼ': 'j', 'ₖ': 'k',
  'ₗ': 'l', 'ₘ': 'm', 'ₙ': 'n', 'ₒ': 'o', 'ₚ': 'p', 'ᵣ': 'r',
  'ₛ': 's', 'ₜ': 't', 'ᵤ': 'u', 'ᵥ': 'v', 'ₓ': 'x',
};

const SUPER_RE = new RegExp(`[${Object.keys(SUPER_MAP).join('')}]+`, 'g');
const SUB_RE = new RegExp(`[${Object.keys(SUB_MAP).join('')}]+`, 'g');

const MATH_WORDS = new Set([
  'sin', 'cos', 'tan', 'csc', 'sec', 'cot', 'arcsin', 'arccos', 'arctan',
  'sinh', 'cosh', 'tanh', 'lim', 'ln', 'log', 'exp', 'det', 'max', 'min',
  'mod', 'deg', 'rad', 'const', 'constant', 'emf', 'vrms', 'irms', 'kemax',
  'dx', 'dy', 'du', 'dv', 'dt', 'dr', 'and', 'or', 'not', 'xor',
]);

function hasMultiWordProse(raw: string): boolean {
  const words = raw.match(/\b[a-zA-Z]{2,}\b/g) ?? [];
  let proseCount = 0;
  for (const w of words) {
    const low = w.toLowerCase();
    if (!MATH_WORDS.has(low) && !/^[A-Za-z][a-z]?(?:in|out|max|min|rms|lat|long|obs|em|rec|esc|beat)$/.test(w)) {
      proseCount++;
      if (proseCount >= 2) return true;
    }
  }
  return false;
}

/** Replaces every `√(...)` with balanced `\sqrt{...}`, handling arbitrarily nested parens. */
function replaceBalancedSqrt(input: string): string {
  let out = '';
  let i = 0;
  while (i < input.length) {
    if (input[i] === '√' && input[i + 1] === '(') {
      let depth = 0;
      let j = i + 1;
      for (; j < input.length; j++) {
        if (input[j] === '(') depth++;
        else if (input[j] === ')') {
          depth--;
          if (depth === 0) break;
        }
      }
      if (depth === 0 && j < input.length) {
        const inner = replaceBalancedSqrt(input.slice(i + 2, j));
        out += `\\sqrt{${inner}}`;
        i = j + 1;
        continue;
      }
    }
    out += input[i++];
  }
  return out.replace(/√([A-Za-z0-9]+)/g, '\\sqrt{$1}');
}

/** Converts plain Unicode math shorthand (used across formula banks) into clean TeX for KaTeX. */
function unicodeMathToTex(raw: string): string {
  let s = raw.trim();
  s = replaceBalancedSqrt(s);
  s = s.replace(SUPER_RE, m => `^{${[...m].map(c => SUPER_MAP[c] ?? c).join('')}}`);
  s = s.replace(SUB_RE, m => `_{${[...m].map(c => SUB_MAP[c] ?? c).join('')}}`);
  s = s
    .replace(/−/g, '-')
    .replace(/×/g, '\\times ')
    .replace(/÷/g, '\\div ')
    .replace(/±/g, '\\pm ')
    .replace(/∓/g, '\\mp ')
    .replace(/·/g, '\\cdot ')
    .replace(/≤/g, '\\le ')
    .replace(/≥/g, '\\ge ')
    .replace(/≠/g, '\\ne ')
    .replace(/≈/g, '\\approx ')
    .replace(/≪/g, '\\ll ')
    .replace(/≫/g, '\\gg ')
    .replace(/⇒/g, '\\Rightarrow ')
    .replace(/∞/g, '\\infty ')
    .replace(/π/g, '\\pi ')
    .replace(/θ/g, '\\theta ')
    .replace(/φ/g, '\\varphi ')
    .replace(/α/g, '\\alpha ')
    .replace(/β/g, '\\beta ')
    .replace(/γ/g, '\\gamma ')
    .replace(/ε/g, '\\varepsilon ')
    .replace(/σ/g, '\\sigma ')
    .replace(/Δ/g, '\\Delta ')
    .replace(/λ/g, '\\lambda ')
    .replace(/μ/g, '\\mu ')
    .replace(/ρ/g, '\\rho ')
    .replace(/ω/g, '\\omega ')
    .replace(/Ω/g, '\\Omega ')
    .replace(/Φ/g, '\\Phi ')
    .replace(/Σ/g, '\\Sigma ')
    .replace(/⊕/g, '\\oplus ')
    .replace(/∫/g, '\\int ')
    .replace(/→/g, '\\to ')
    .replace(/⌈([^⌉]+)⌉/g, '\\lceil $1 \\rceil ')
    .replace(/(?<!\\)\b(arcsin|arccos|arctan|sin|cos|tan|csc|sec|cot)(?=[A-Zθφ]|\\)/g, '\\$1 ')
    .replace(/(?<!\\)\b(arcsin|arccos|arctan|sin|cos|tan|csc|sec|cot|lim|ln|log|det|max|min)\b/g, '\\$1 ');
  return s;
}

const DELIM_RE = /\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]|\\\(([\s\S]+?)\\\)|\$(?!\s)([^$\n]*?[\\^_{}=+\-*/<>α-ωΑ-Ω√∫∑∏π∞θλΔ²³⁰¹⁴⁵⁶⁷⁸⁹₀₁₂₃₄₅₆₇₈₉][^$\n]*?)(?<!\s)\$/g;

function parseSegments(text: string, autoMath?: boolean): Segment[] {
  if (!text) return [];
  if (autoMath && !text.includes('$') && !text.includes('\\(') && !text.includes('\\[')) {
    // Keep English/CS prose descriptions readable instead of letting KaTeX collapse word spaces
    if (hasMultiWordProse(text)) {
      return [{ kind: 'text', value: text }];
    }
    return [{ kind: 'inline', tex: unicodeMathToTex(text) }];
  }
  const out: Segment[] = [];
  let last = 0;
  for (const m of text.matchAll(DELIM_RE)) {
    const idx = m.index ?? 0;
    if (idx > last) out.push({ kind: 'text', value: text.slice(last, idx) });
    if (m[1] != null) out.push({ kind: 'display', tex: m[1].trim() });
    else if (m[2] != null) out.push({ kind: 'display', tex: m[2].trim() });
    else if (m[3] != null) out.push({ kind: 'inline', tex: m[3].trim() });
    else if (m[4] != null) out.push({ kind: 'inline', tex: m[4].trim() });
    last = idx + m[0].length;
  }
  if (last < text.length) out.push({ kind: 'text', value: text.slice(last) });
  if (out.length === 1 && out[0].kind === 'text' && /\\(?:frac|sqrt|int|sum|lim|vec|bar|overline|underline)\b/.test(text)) {
    return [{ kind: 'inline', tex: text }];
  }
  return out;
}

/** Renders mixed plain text and LaTeX math ($...$, $$...$$, \(...\), \[...\]) offline via KaTeX. */
export function MathText({
  text,
  className,
  autoMath = false,
}: {
  text: string;
  className?: string;
  autoMath?: boolean;
}) {
  const rendered = useMemo(() => {
    const segs = parseSegments(text, autoMath);
    return segs.map(seg => {
      if (seg.kind === 'text') return { kind: 'text' as const, value: seg.value };
      try {
        const html = katex.renderToString(seg.tex, {
          displayMode: seg.kind === 'display',
          throwOnError: false,
          strict: false,
          trust: false,
          output: 'html',
        });
        return { kind: seg.kind, html };
      } catch {
        return { kind: 'text' as const, value: seg.tex };
      }
    });
  }, [text, autoMath]);

  return (
    <span className={className}>
      {rendered.map((item, i) =>
        item.kind === 'text' ? (
          <Fragment key={i}>{item.value}</Fragment>
        ) : item.kind === 'display' ? (
          <span key={i} className="my-1 block overflow-x-auto" dangerouslySetInnerHTML={{ __html: item.html }} />
        ) : (
          <span key={i} className="inline-block max-w-full align-middle" dangerouslySetInnerHTML={{ __html: item.html }} />
        ),
      )}
    </span>
  );
}
