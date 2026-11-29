/**
 * اللعبة 1 — ساعة الكيمياء: ساعة تناظرية حقيقية بعقارب الساعات والدقائق والثواني، وأرقامها رموز العناصر من H إلى Mg.
 * تدور العقارب معًا بنسبها الحقيقية (الساعات = الدقائق ÷ 12) ثم تتباطأ وتتوقف عند عنصر.
 * العنصر المحدَّد يُستخرج من زاوية رأس عقرب الدقائق فعليًا، والسؤال المعروض هو سؤال ذلك العنصر
 * (الموقع n ↔ السؤال n)، فلا يوجد اختيار عشوائي منفصل عن الساعة.
 */
import React, { useState } from 'react';
import { CLOCK_ELEMENTS, CLOCK_QUESTIONS, GAMES, NO_PHRASES, OK_PHRASES, angleOfPosition, positionFromAngle } from './data';
import type { IsoApi } from './state';
import { Banner, Choice, GOLD, GoldBtn, GameShell, ResultCard, Txt, goldBurst } from './ui';
import type { GameId } from './data';
import { pick } from '../../engine/texts';
import { sounds } from '../../utils/audio';
import { useSafeTimeouts } from '../../utils/draft';

const META = GAMES[0];
const LETTERS = ['أ', 'ب', 'ج', 'د'];
const SPIN_MS = 4600;
const PTS = 10;
const C = 200;

const ClockFace: React.FC<{ rot: number; spinning: boolean; pointed: number | null; label: string }> = ({ rot, spinning, pointed, label }) => {
  const tr = spinning ? `transform ${SPIN_MS}ms cubic-bezier(0.1, 0.7, 0.1, 1)` : 'none';
  const hand = (deg: number) => ({ transform: `rotate(${deg}deg)`, transformOrigin: `${C}px ${C}px`, transition: tr } as React.CSSProperties);
  return (
    <svg viewBox="0 0 400 400" className="w-full h-auto" role="img" aria-label={label} data-rot={Math.round(rot)} data-pointed={pointed ?? ''}>
      <defs>
        <radialGradient id="clk-face" cx="50%" cy="45%" r="60%"><stop offset="0" stopColor="#1d3a85" /><stop offset="1" stopColor="#0a1a44" /></radialGradient>
        <linearGradient id="clk-bezel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f6e2a8" /><stop offset="0.5" stopColor="#ddb455" /><stop offset="1" stopColor="#8a6420" /></linearGradient>
        <filter id="clk-shadow" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="4" stdDeviation="5" floodOpacity="0.5" /></filter>
      </defs>
      <circle cx={C} cy={C} r="194" fill="url(#clk-bezel)" filter="url(#clk-shadow)" />
      <circle cx={C} cy={C} r="182" fill="#0b1838" />
      <circle cx={C} cy={C} r="176" fill="url(#clk-face)" />
      {/* تدريجات الدقائق */}
      {Array.from({ length: 60 }, (_, i) => {
        const major = i % 5 === 0;
        return <line key={i} x1={C} y1={C - 172} x2={C} y2={C - (major ? 160 : 166)} stroke={major ? GOLD : '#7f96cf'} strokeWidth={major ? 3 : 1.2} transform={`rotate(${i * 6} ${C} ${C})`} />;
      })}
      {/* رموز العناصر مكان الأرقام */}
      {CLOCK_ELEMENTS.map(el => {
        const a = (angleOfPosition(el.pos) * Math.PI) / 180;
        const x = C + 128 * Math.sin(a);
        const y = C - 128 * Math.cos(a);
        const on = pointed === el.pos;
        return (
          <g key={el.pos}>
            {on && <circle cx={x} cy={y} r="27" fill={GOLD} opacity="0.28" className="mass-pop" />}
            <text x={x} y={y + 2} textAnchor="middle" dominantBaseline="central" fontSize={el.sym.length > 1 ? 25 : 28} fontWeight="800" fill={on ? '#fff6dc' : '#ffffff'} fontFamily="Cairo, sans-serif">{el.sym}</text>
            <text x={x} y={y + 21} textAnchor="middle" fontSize="10" fill={on ? GOLD : '#9fb2e3'} fontFamily="Cairo, sans-serif">{el.pos}</text>
          </g>
        );
      })}
      <text x={C} y="262" textAnchor="middle" fontSize="13" fill="#9fb2e3" fontFamily="Cairo, sans-serif">ساعة الكيمياء</text>
      {/* العقارب: الساعات = الدقائق ÷ 12 كالساعة الحقيقية، والثواني أسرع */}
      <g style={hand(rot / 12)}>
        <path d={`M${C - 7} ${C + 14} L${C - 5} ${C - 84} L${C} ${C - 98} L${C + 5} ${C - 84} L${C + 7} ${C + 14} Z`} fill="#c8962e" stroke="#0b1838" strokeWidth="2" strokeLinejoin="round" />
      </g>
      <g style={hand(rot)}>
        <path d={`M${C - 5} ${C + 18} L${C - 3.5} ${C - 128} L${C} ${C - 150} L${C + 3.5} ${C - 128} L${C + 5} ${C + 18} Z`} fill="#f6e2a8" stroke="#0b1838" strokeWidth="2" strokeLinejoin="round" />
        <circle cx={C} cy={C - 150} r="5" fill="#fff" />
      </g>
      <g style={hand(rot * 5)}>
        <line x1={C} y1={C + 30} x2={C} y2={C - 158} stroke="#fb7185" strokeWidth="2" strokeLinecap="round" />
        <circle cx={C} cy={C + 22} r="5" fill="#fb7185" />
      </g>
      <circle cx={C} cy={C} r="11" fill="#0b1838" stroke={GOLD} strokeWidth="4" />
      <circle cx={C} cy={C} r="4" fill={GOLD} />
    </svg>
  );
};

export const Clock: React.FC<{ api: IsoApi; onHub: () => void; onGo: (g: GameId) => void; onReset: () => void }> = ({ api, onHub, onGo, onReset }) => {
  const saved = api.data.results.clock;
  const later = useSafeTimeouts();
  const [rot, setRot] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [pointed, setPointed] = useState<number | null>(null);
  const [answers, setAnswers] = useState<Record<number, boolean>>({}); // موقع العنصر → صحيح؟
  const [chosen, setChosen] = useState<number | null>(null);
  const [fb, setFb] = useState<string>('');
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(Boolean(saved));

  const answeredN = Object.keys(answers).length;
  const q = pointed != null ? CLOCK_QUESTIONS[pointed - 1] : null;
  const el = pointed != null ? CLOCK_ELEMENTS[pointed - 1] : null;
  const pts = saved ? saved.pts : Object.values(answers).filter(Boolean).length * PTS;
  const correctN = saved ? saved.correct : Object.values(answers).filter(Boolean).length;

  const spin = () => {
    if (spinning || finished) return;
    const open = CLOCK_ELEMENTS.map(e => e.pos).filter(p => answers[p] === undefined);
    if (!open.length) return;
    const target = open[Math.floor(Math.random() * open.length)];
    const cur = ((rot % 360) + 360) % 360;
    let delta = (angleOfPosition(target) - cur + 360) % 360;
    if (delta < 70) delta += 360;
    const next = rot + 360 * 4 + delta;
    sounds.click(); sounds.spin(SPIN_MS);
    setStarted(true); setPointed(null); setChosen(null); setFb('');
    setSpinning(true);
    setRot(next);
    later(() => {
      setSpinning(false);
      // العنصر المحدَّد يُقرأ من زاوية رأس عقرب الدقائق نفسها
      setPointed(positionFromAngle(next));
    }, SPIN_MS + 80);
  };

  const answer = (i: number) => {
    if (!q || pointed == null || chosen != null) return;
    const ok = i === q.a;
    setChosen(i);
    setFb(pick(ok ? OK_PHRASES : NO_PHRASES));
    const next = { ...answers, [pointed]: ok };
    setAnswers(next);
    if (ok) { sounds.correct(); goldBurst(55); } else sounds.wrong();
    if (Object.keys(next).length === CLOCK_ELEMENTS.length) {
      api.commit('clock', Object.fromEntries(CLOCK_ELEMENTS.map(e => [String(e.pos - 1), next[e.pos] ? PTS : 0])));
    }
  };

  const allDone = answeredN === CLOCK_ELEMENTS.length;

  return (
    <GameShell meta={META} points={pts} done={api.data.results} onHub={onHub} onGo={onGo} onReset={onReset}>
      {finished && saved && (
        <ResultCard title="أنهيتَ دورات الساعة الاثنتي عشرة!" pts={saved.pts} correct={saved.correct} total={saved.total} onHub={onHub} onReplay={onReset} onNext={() => onGo('box')} nextLabel="خَمِّن مَن أنا؟" />
      )}

      {!finished && (
        <div className="max-w-5xl mx-auto grid lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)] gap-6 items-start">
          <div className="flex flex-col items-center">
            <div className="w-full max-w-[400px]">
              <ClockFace rot={rot} spinning={spinning} pointed={pointed} label={el ? `الساعة تشير إلى ${el.sym} ${el.name}` : 'ساعة الكيمياء'} />
            </div>
            <p className="mt-3 text-slate-100" aria-live="polite">
              السؤال <b className="text-amber-300 font-display text-xl">{chosen != null ? answeredN : Math.min(answeredN + 1, 12)}</b> من 12
            </p>
            <div className="mt-2 flex flex-wrap justify-center gap-1.5" aria-label="مؤشر العناصر المحلولة">
              {CLOCK_ELEMENTS.map(e => (
                <span key={e.pos} className={`w-9 h-7 rounded-lg grid place-items-center text-[12px] font-bold ${answers[e.pos] === undefined ? 'border border-white/25 text-slate-300' : answers[e.pos] ? 'bg-amber-400 text-slate-950' : 'bg-rose-500/80 text-white'}`}>{e.sym}</span>
              ))}
            </div>
            {!allDone && (
              <GoldBtn onClick={spin} disabled={spinning || (q != null && chosen == null)} className="mt-4 min-w-[220px]">
                {spinning ? 'العقارب تدور…' : started ? '⏱️ دورة جديدة' : 'ابدأ التحدي'}
              </GoldBtn>
            )}
          </div>

          <div className="min-w-0">
            {spinning && <Banner tone="info">العقارب تدور وتتباطأ… أين سيتوقف رأس العقرب؟</Banner>}
            {!spinning && !q && !allDone && <Banner tone="info">اضغط «ابدأ التحدي» لتدور عقارب الساعة؛ والسؤال الذي يظهر هو سؤال العنصر الذي يشير إليه رأس عقرب الدقائق.</Banner>}

            {q && el && pointed != null && (
              <div className="section-card rounded-3xl p-5 sm:p-7 animate-in">
                <p className="inline-flex items-center gap-2 rounded-full border border-amber-400/60 bg-amber-400/10 px-4 py-1 text-[14px] text-amber-200" data-testid="pointed">
                  العقرب يشير إلى <b className="font-display text-xl text-amber-300" dir="ltr">{el.sym}</b> · {el.name} · الموقع {el.pos} ← السؤال {pointed}
                </p>
                <h3 className="mt-3 text-xl sm:text-2xl leading-[2] text-white">{q.q}</h3>
                <div className="mt-4 space-y-2.5">
                  {q.o.map((o, i) => (
                    <Choice key={i} letter={LETTERS[i]} onClick={() => answer(i)} disabled={chosen != null} className="text-base sm:text-lg"
                      state={chosen == null ? 'idle' : i === q.a ? 'right' : i === chosen ? 'wrong' : 'dim'}>
                      <Txt>{o}</Txt>
                    </Choice>
                  ))}
                </div>
                {chosen != null && (
                  <Banner tone={chosen === q.a ? 'ok' : 'no'} title={`${fb}${chosen === q.a ? ` +${PTS} نقاط` : ''}`} className="mt-4">
                    {chosen !== q.a && <p>الإجابة الصحيحة: <b className="text-amber-300">{LETTERS[q.a]}. <Txt>{q.o[q.a]}</Txt></b></p>}
                    <p>{q.e}</p>
                  </Banner>
                )}
              </div>
            )}

            {allDone && chosen != null && (
              <div className="mt-4 text-center">
                <GoldBtn onClick={() => setFinished(true)}>عرض النتيجة النهائية</GoldBtn>
                <p className="mt-2 text-sm text-slate-300">أجبتَ بشكل صحيح عن {correctN} من 12 · {pts} نقطة</p>
              </div>
            )}
          </div>
        </div>
      )}
    </GameShell>
  );
};
