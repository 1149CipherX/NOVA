import katex from 'katex';
import 'katex/dist/katex.min.css';
import { Fragment, useMemo } from 'react';

type Segment =
  | { kind: 'text'; value: string }
  | { kind: 'inline' | 'display'; tex: string };

const SUPER_MAP: Record<string, string> = {
  '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4',
  '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-', '⁺': '+', 'ⁿ': 'n',
};
const SUB_MAP: Record<string, string> = {
  '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4',
  '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9', 'ₙ': 'n', 'ₓ': 'x',
};

/** Converts plain Unicode math shorthand (used across legacy formula banks) into clean TeX for KaTeX. */
function unicodeMathToTex(raw: string): string {
  let s = raw.trim();
  s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺ⁿ]+/g, m => `^{${[...m].map(c => SUPER_MAP[c] ?? c).join('')}}`);
  s = s.replace(/[₀₁₂₃₄₅₆₇₈₉ₙₓ]+/g, m => `_{${[...m].map(c => SUB_MAP[c] ?? c).join('')}}`);
  s = s
    .replace(/√\(([^)]+)\)/g, '\\sqrt{$1}')
    .replace(/√([A-Za-z0-9]+)/g, '\\sqrt{$1}')
    .replace(/−/g, '-')
    .replace(/×/g, '\\times ')
    .replace(/÷/g, '\\div ')
    .replace(/±/g, '\\pm ')
    .replace(/≤/g, '\\le ')
    .replace(/≥/g, '\\ge ')
    .replace(/≠/g, '\\ne ')
    .replace(/≈/g, '\\approx ')
    .replace(/∞/g, '\\infty ')
    .replace(/π/g, '\\pi ')
    .replace(/θ/g, '\\theta ')
    .replace(/α/g, '\\alpha ')
    .replace(/β/g, '\\beta ')
    .replace(/γ/g, '\\gamma ')
    .replace(/Δ/g, '\\Delta ')
    .replace(/λ/g, '\\lambda ')
    .replace(/μ/g, '\\mu ')
    .replace(/ω/g, '\\omega ')
    .replace(/Ω/g, '\\Omega ')
    .replace(/Σ/g, '\\Sigma ')
    .replace(/∫/g, '\\int ')
    .replace(/→/g, '\\to ');
  return s;
}

const DELIM_RE = /\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]|\\\(([\s\S]+?)\\\)|\$(?!\s)([^$\n]*?[\\^_{}=+\-*/<>α-ωΑ-Ω√∫∑∏π∞θλΔ²³⁰¹⁴⁵⁶⁷⁸⁹₀₁₂₃₄₅₆₇₈₉][^$\n]*?)(?<!\s)\$/g;

function parseSegments(text: string, autoMath?: boolean): Segment[] {
  if (!text) return [];
  if (autoMath && !text.includes('$') && !text.includes('\\(') && !text.includes('\\[')) {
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
