/**
 * مكونات مختبر المول المشتركة: إطار اللعبة (العودة لصفحة المختبر وقائمة المختبرات، النقاط)،
 * وزر «إعادة اللعبة ↻»، وشاشة النتيجة، وبطاقة المسألة. الألوان كحلية وزرقاء وذهبية، والأحمر للتنبيه فقط.
 */
import React, { useState } from 'react';
import { ArrowRight, FlaskConical } from 'lucide-react';
import { sounds } from '../../utils/audio';
import { Banner, GoldBtn, QuietBtn } from '../mass/ui';
import { SoundToggle } from '../ratio/ui';
import { ConfirmReset } from '../atomic/ui';
import { LETTERS, type Calc, type MoleMeta } from './data';
import { pickCheer } from './cheers';

export { Banner, Choice, GOLD, GoldBtn, QuietBtn, goldBurst } from '../mass/ui';

/** عبارة تحفيزية قصيرة بعد الإجابة (تُختار مرة واحدة عند ظهورها). */
export const CheerLine: React.FC<{ ok: boolean; female?: boolean; className?: string }> = ({ ok, female, className = '' }) => {
  const [text] = useState(() => pickCheer(ok, female));
  return (
    <p role="status" className={`mole-cheer flex items-center justify-center gap-2 rounded-2xl border px-4 py-2.5 text-center font-display text-base sm:text-lg leading-relaxed ${ok ? 'border-amber-400/60 bg-amber-400/15 text-amber-100' : 'border-[#6f9bf5]/50 bg-[#2f6fd6]/15 text-[#dbe7ff]'} ${className}`}>
      {text}
    </p>
  );
};

export interface NavProps { onHub: () => void; onExit: () => void }

export const ReplayBtn: React.FC<{ onClick: () => void }> = ({ onClick }) => (
  <QuietBtn onClick={onClick} className="border-amber-400/70">إعادة اللعبة ↻</QuietBtn>
);

export const MoleShell: React.FC<NavProps & {
  meta: MoleMeta;
  points: number;
  /** يبدأ اللعبة من جديد (بعد تأكيد)، ويُخفى الزر السفلي إن لم يُمرَّر. */
  onReset?: () => void;
  silent?: boolean;
  children: React.ReactNode;
}> = ({ meta, points, onHub, onExit, onReset, silent, children }) => {
  const [ask, setAsk] = useState(false);
  return (
    <div className="py-2 sm:py-5">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2 flex-wrap">
          <button type="button" onClick={() => { sounds.click(); onHub(); }} className="gold-pill inline-flex items-center gap-2 h-10 px-4 rounded-2xl text-sm text-white hover:text-amber-200 transition-colors">
            <ArrowRight className="w-4 h-4" aria-hidden="true" /> صفحة المختبر الرئيسية
          </button>
          <button type="button" onClick={() => { sounds.click(); onExit(); }} className="gold-pill inline-flex items-center gap-2 h-10 px-4 rounded-2xl text-sm text-white hover:text-amber-200 transition-colors">
            <FlaskConical className="w-4 h-4" aria-hidden="true" /> قائمة المختبرات
          </button>
        </div>
        <div className="flex items-center gap-2">
          {!silent && <SoundToggle />}
          <span className="gold-pill rounded-2xl h-10 px-4 inline-flex items-center gap-2 text-sm text-white" aria-live="polite">
            <span className="text-amber-300 font-display text-lg leading-none">{points}</span> نقطة
          </span>
        </div>
      </div>
      <header className="mt-4 text-center">
        <h1 className="font-display text-2xl sm:text-4xl text-white leading-snug">{meta.title}</h1>
        <p className="mt-2 inline-block px-4 py-1 rounded-full border border-amber-400/50 bg-amber-400/10 text-[14px] text-amber-200">{meta.badge}</p>
      </header>
      <div className="mt-5">{children}</div>
      {onReset && (
        <div className="mt-8 flex justify-center">
          <button type="button" onClick={() => { sounds.click(); setAsk(true); }} className="inline-flex items-center gap-2 h-11 px-5 rounded-2xl border border-rose-400/50 text-rose-200 hover:bg-rose-500/10 text-sm transition-colors">
            إعادة اللعبة ↻
          </button>
        </div>
      )}
      {ask && <ConfirmReset onYes={() => { setAsk(false); onReset?.(); }} onNo={() => setAsk(false)} />}
    </div>
  );
};

/** شاشة النتيجة النهائية للألعاب الفردية. */
export const SoloResult: React.FC<NavProps & { correct: number; total: number; points: number; onReplay: () => void }> = ({ correct, total, points, onHub, onReplay }) => (
  <div className="section-card rounded-3xl p-6 sm:p-8 text-center max-w-2xl mx-auto animate-in" role="status">
    <p className="font-display text-3xl text-amber-300">🏁 انتهت اللعبة</p>
    <p className="mt-3 text-lg text-white">الإجابات الصحيحة: <b className="text-amber-300 font-display text-3xl">{correct}</b> من {total}</p>
    <p className="mt-1 text-lg text-white">نقاطك المحتسبة: <b className="font-display text-3xl text-amber-300">{points}</b></p>
    <div className="mt-5 flex flex-wrap justify-center gap-3">
      <GoldBtn onClick={onHub}>قائمة ألعاب المختبر</GoldBtn>
      <ReplayBtn onClick={onReplay} />
    </div>
  </div>
);

/**
 * مسألة «أجب عن المطلوب»: يختار اللاعب إجابة (أو إجابة لكل مطلب) ثم يعتمدها، ولا تغيير بعد الاعتماد.
 * `picked` تُمرَّر بعد الاعتماد فتُلوَّن الخيارات.
 */
export const CalcCard: React.FC<{
  calc: Calc;
  heading: React.ReactNode;
  female?: boolean;
  picked: number[] | null;
  onSubmit: (picked: number[], ok: boolean) => void;
}> = ({ calc, heading, female, picked, onSubmit }) => {
  const [sel, setSel] = useState<(number | null)[]>(() => calc.parts.map(() => null));
  const locked = picked !== null;
  const ready = sel.every(v => v !== null);
  const ok = locked && calc.parts.every((p, i) => picked[i] === p.a);
  return (
    <div className="section-card rounded-3xl p-4 sm:p-6 animate-in">
      <div className="text-sm text-amber-300">{heading}</div>
      <p className="mt-1 text-lg sm:text-2xl leading-[2] text-white">{calc.q}</p>
      {calc.given && <p className="text-[14px] sm:text-base leading-loose text-[#b9cdf5]">{calc.given}</p>}
      {calc.parts.map((p, i) => (
        <fieldset key={i} className="mt-3 border-0 p-0 m-0 min-w-0">
          {p.label && <legend className="font-display text-lg text-amber-200" dir="auto">{p.label}</legend>}
          <div className="mt-1 grid grid-cols-1 sm:grid-cols-2 gap-2.5" role="group" aria-label={p.label ?? 'الخيارات'}>
            {p.o.map((opt, k) => {
              const state = !locked ? (sel[i] === k ? 'sel' : 'idle') : k === p.a ? 'right' : picked[i] === k ? 'wrong' : 'dim';
              const cls = { idle: 'border-white/15 bg-slate-900/60 hover:border-amber-400/70', sel: 'border-amber-400 bg-amber-400/20', right: 'border-amber-400 bg-amber-400/25 text-amber-100', wrong: 'border-rose-400/70 bg-rose-500/15 text-rose-200', dim: 'border-white/10 bg-slate-900/40 opacity-60' }[state];
              return (
                <button key={k} type="button" disabled={locked} aria-pressed={sel[i] === k} onClick={() => { sounds.click(); setSel(s => s.map((v, j) => (j === i ? k : v))); }}
                  className={`flex items-center gap-3 text-right rounded-2xl border-2 px-3 py-2.5 text-[16px] sm:text-lg text-white transition-colors disabled:cursor-default ${cls}`}>
                  <span className="shrink-0 w-8 h-8 rounded-full border border-current/40 grid place-items-center font-display text-sm text-amber-300">{LETTERS[k]}</span>
                  <bdi className="min-w-0 flex-1">{opt}</bdi>
                </button>
              );
            })}
          </div>
        </fieldset>
      ))}
      {!locked && <GoldBtn className="mt-4" disabled={!ready} onClick={() => onSubmit(sel as number[], calc.parts.every((p, i) => sel[i] === p.a))}>{female ? 'اعتمدي الإجابة' : 'اعتمد الإجابة'}</GoldBtn>}
      {locked && <CheerLine ok={ok} female={female} className="mt-4" />}
      {locked && (
        <Banner tone={ok ? 'ok' : 'no'} title={ok ? (female ? 'أحسنتِ! إجابة صحيحة' : 'أحسنت! إجابة صحيحة') : 'إجابة غير صحيحة'} className="mt-3">
          <p>الإجابة الصحيحة:</p>
          {calc.answer.map(a => <p key={a}><bdi className="font-bold text-amber-200">{a}</bdi></p>)}
        </Banner>
      )}
    </div>
  );
};

/** لوحة نتائج لاعبَين. */
export const DuelBoard: React.FC<{
  names: [string, string];
  values: [number, number];
  unit: string;
  turn: 0 | 1 | null;
  colors: readonly [string, string];
  round?: number;
  question?: number;
  notes?: [string, string];
}> = ({ names, values, unit, turn, colors, round, question, notes }) => (
  <div className="section-card rounded-3xl p-3 sm:p-4 mb-3" role="status" aria-live="polite">
    <div className="flex items-stretch justify-between gap-2 sm:gap-4">
      {([0, 1] as const).map(t => (
        <div key={t} className="flex-1 min-w-0 text-center rounded-2xl p-2 border-2 border-transparent" style={turn === t ? { borderColor: colors[t], background: '#ffffff0d' } : undefined}>
          <p className="font-display text-base sm:text-xl leading-tight break-words" style={{ color: colors[t] }}>{names[t]}</p>
          <p className="font-display text-4xl sm:text-5xl text-white tabular-nums" data-testid={`score-${t}`}>{values[t]}</p>
          <p className="text-[12px] text-slate-300">{notes ? notes[t] : unit}</p>
        </div>
      ))}
    </div>
    {round !== undefined && (
      <p className="mt-2 text-center text-[13px] sm:text-sm text-slate-200">الجولة <b className="text-amber-300">{round}</b> من 3 · السؤال <b className="text-amber-300">{question}</b> من 6</p>
    )}
  </div>
);

/** حقلا اسمَي اللاعبَين في شاشة البداية. */
export const NameFields: React.FC<{
  names: [string, string];
  labels: [string, string];
  colors: readonly [string, string];
  onChange: (n: [string, string]) => void;
}> = ({ names, labels, colors, onChange }) => (
  <div className="grid sm:grid-cols-2 gap-4">
    {([0, 1] as const).map(t => (
      <label key={t} className="block text-sm text-slate-200">
        {labels[t]}
        <input value={names[t]} maxLength={20} onChange={e => onChange(t === 0 ? [e.target.value.slice(0, 20), names[1]] : [names[0], e.target.value.slice(0, 20)])}
          className="mt-1 w-full h-12 rounded-xl border bg-slate-950/60 px-4 text-white text-lg focus:outline-none focus:border-amber-400" style={{ borderColor: `${colors[t]}88` }} />
      </label>
    ))}
  </div>
);
