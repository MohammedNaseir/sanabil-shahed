/**
 * محلّل تعبيرات حسابية آمن (بلا eval) للوحة «مصنع الأرقام».
 * يدعم: + − × ÷ ، الأقواس، الكسور (/)، الأعداد العشرية، الأسس (^)، والصيغة العلمية (1.66e-24 أو 1.66×10^-24).
 * يقبل الأرقام العربية والفاصلة العشرية العربية.
 */
export function normalizeDigits(s: string) {
  return s
    .replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/[٫,،]/g, '.')
    .replace(/[−–—]/g, '-')
    .replace(/[⁻]/g, '-')
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, d => String('⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(d)));
}

type Tok = { t: 'n'; v: number } | { t: 'op'; v: string };

function tokenize(src: string): Tok[] | null {
  const s = normalizeDigits(src).replace(/\s+/g, '').replace(/[xX*]/g, '×').replace(/\//g, '÷').replace(/\bu\b|غم|g/gi, '');
  const out: Tok[] = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/[0-9.]/.test(c)) {
      const m = /^(\d+\.?\d*|\.\d+)(e[+-]?\d+)?/i.exec(s.slice(i));
      if (!m) return null;
      out.push({ t: 'n', v: Number(m[0]) });
      i += m[0].length;
    } else if ('+-×÷^()'.includes(c)) {
      out.push({ t: 'op', v: c });
      i++;
    } else return null;
  }
  return out;
}

/** يعيد قيمة التعبير أو NaN إن كان غير صالح. */
export function evaluate(src: string): number {
  const toks = tokenize(src);
  if (!toks || toks.length === 0) return NaN;
  let p = 0;
  const peek = () => toks[p];
  const isOp = (v: string) => peek()?.t === 'op' && (peek() as { v: string }).v === v;
  function primary(): number {
    const t = peek();
    if (!t) throw new Error('end');
    if (t.t === 'n') { p++; return t.v; }
    if (isOp('(')) { p++; const v = expr(); if (!isOp(')')) throw new Error('paren'); p++; return v; }
    throw new Error('tok');
  }
  function unary(): number {
    if (isOp('-')) { p++; return -unary(); }
    if (isOp('+')) { p++; return unary(); }
    return primary();
  }
  function power(): number {
    const base = unary();
    if (isOp('^')) { p++; return Math.pow(base, power()); }
    return base;
  }
  function term(): number {
    let v = power();
    while (isOp('×') || isOp('÷')) {
      const op = (peek() as { v: string }).v; p++;
      const r = power();
      v = op === '×' ? v * r : v / r;
    }
    return v;
  }
  function expr(): number {
    let v = term();
    while (isOp('+') || isOp('-')) {
      const op = (peek() as { v: string }).v; p++;
      const r = term();
      v = op === '+' ? v + r : v - r;
    }
    return v;
  }
  try {
    const v = expr();
    return p === toks.length && Number.isFinite(v) ? v : NaN;
  } catch {
    return NaN;
  }
}

/** هل القيمة قريبة من الهدف (فرق نسبي أو مطلق)؟ */
export function closeTo(v: number, target: number, tol = 0.003) {
  if (!Number.isFinite(v)) return false;
  return Math.abs(v - target) <= Math.max(Math.abs(target) * tol, 1e-12);
}

/** عرض عدد بصيغة علمية عربية-لاتينية قصيرة عند الحاجة. */
export function fmt(v: number) {
  if (!Number.isFinite(v)) return '—';
  if (v !== 0 && (Math.abs(v) < 1e-3 || Math.abs(v) >= 1e6)) {
    const [m, e] = v.toExponential(3).split('e');
    return `${Number(m)}×10^${Number(e)}`;
  }
  return String(Number(v.toPrecision(6)));
}
