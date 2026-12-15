/**
 * عجلة الصقور: عجلة كبيرة بخمس عشرة خانة، تدور وتتوقف على خانة لم تظهر من قبل فتظهر بطاقة سؤالها.
 * محاولة واحدة لكل سؤال، ولا يتكرر سؤال حتى تظهر الأسئلة كلها.
 */
import React, { useEffect, useRef, useState } from 'react';
import { LETTERS, MOLE_GAMES, WHEEL_QUESTIONS } from './data';
import { MOLE_GAME_TASKS } from '../../content/moleTasks';
import { useSaved, type MoleApi } from './state';
import { Banner, CheerLine, Choice, GOLD, GoldBtn, MoleShell, SoloResult, goldBurst, type NavProps } from './ui';
import { sounds } from '../../utils/audio';

const META = MOLE_GAMES[0];
const N = WHEEL_QUESTIONS.length;
const STEP = 360 / N;
const SPIN_MS = 4200;
const FILLS = ['#2a4fb0', '#13265a', '#3b6fd6'];

interface Save { answers: Record<number, number>; cur: number | null; rot: number; end: boolean }

const at = (deg: number, r: number) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return `${(200 + r * Math.cos(a)).toFixed(2)} ${(200 + r * Math.sin(a)).toFixed(2)}`;
};

const WheelArt: React.FC<{ rot: number; spinning: boolean; used: Record<number, number>; cur: number | null }> = ({ rot, spinning, used, cur }) => (
  <div className="relative mx-auto w-full max-w-[520px]" style={{ perspective: '1100px' }}>
    <div style={{ transform: 'rotateX(16deg)', transformStyle: 'preserve-3d' }}>
      <svg viewBox="0 0 400 430" className="w-full h-auto block" role="img" aria-label="عجلة الأسئلة">
        <defs>
          <radialGradient id="mw-shine" cx="0.35" cy="0.28" r="0.75"><stop offset="0" stopColor="#fff" stopOpacity="0.34" /><stop offset="0.5" stopColor="#fff" stopOpacity="0.04" /><stop offset="1" stopColor="#000" stopOpacity="0.34" /></radialGradient>
          <linearGradient id="mw-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fbeab2" /><stop offset="0.5" stopColor={GOLD} /><stop offset="1" stopColor="#8d6722" /></linearGradient>
        </defs>
        <ellipse cx="200" cy="414" rx="170" ry="14" fill="#000" opacity="0.35" />
        {/* سماكة العجلة */}
        {Array.from({ length: 9 }, (_, i) => <circle key={i} cx="200" cy={218 - i * 2} r="190" fill={i < 3 ? '#4a3510' : '#80601f'} />)}
        <circle cx="200" cy="200" r="190" fill="url(#mw-gold)" />
        <g style={{ transform: `rotate(${rot}deg)`, transformOrigin: '200px 200px', transition: spinning ? `transform ${SPIN_MS}ms cubic-bezier(0.12, 0.7, 0.1, 1)` : 'none' }}>
          {WHEEL_QUESTIONS.map((_, i) => {
            const done = used[i] !== undefined && cur !== i;
            return (
              <g key={i}>
                <path d={`M200 200 L${at(i * STEP, 176)} A176 176 0 0 1 ${at((i + 1) * STEP, 176)} Z`} fill={done ? '#2b3350' : i % 2 ? FILLS[1] : i % 4 === 0 ? FILLS[0] : FILLS[2]} stroke={GOLD} strokeWidth="1.6" />
                <g transform={`rotate(${i * STEP + STEP / 2} 200 200)`}>
                  <text x="200" y="58" textAnchor="middle" fontSize="23" fontWeight="800" fill={done ? '#7f89a8' : '#fff6dc'} fontFamily="Cairo, sans-serif">{done ? '✓' : i + 1}</text>
                </g>
              </g>
            );
          })}
        </g>
        <circle cx="200" cy="200" r="176" fill="url(#mw-shine)" pointerEvents="none" />
        {Array.from({ length: N }, (_, i) => { const [x, y] = at(i * STEP, 183).split(' ').map(Number); return <circle key={i} cx={x} cy={y} r="4.6" fill="#fffbe8" stroke="#8d6722" className={spinning ? 'chem-twinkle' : ''} style={{ animationDelay: `${(i % 3) * 0.2}s`, animationDuration: '0.6s' }} />; })}
        <circle cx="200" cy="205" r="42" fill="#000" opacity="0.3" />
        <circle cx="200" cy="200" r="40" fill="url(#mw-gold)" />
        <circle cx="200" cy="200" r="29" fill="#0f2358" />
        <text x="200" y="208" textAnchor="middle" fontSize="23" fontWeight="800" fill={GOLD} fontFamily="Cairo, sans-serif">مول</text>
        {/* المؤشر */}
        <path d="M172 4 H228 L200 52 Z" fill="#d9495f" stroke="#fff" strokeWidth="3" strokeLinejoin="round" />
        <circle cx="200" cy="13" r="6" fill="#fff" />
      </svg>
    </div>
  </div>
);

export const Wheel: React.FC<NavProps & { api: MoleApi; onReset: () => void }> = ({ api, onHub, onExit, onReset }) => {
  const [s, setS] = useSaved<Save>(api, 'wheel', () => ({ answers: {}, cur: null, rot: 0, end: false }),
    v => typeof v.answers === 'object' && !!v.answers && typeof v.rot === 'number' && (v.cur === null || (v.cur >= 0 && v.cur < N)));
  const [spinning, setSpinning] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const doneN = Object.keys(s.answers).length;
  const correct = WHEEL_QUESTIONS.filter((q, i) => s.answers[i] === q.a).length;
  const q = s.cur !== null && !spinning ? WHEEL_QUESTIONS[s.cur] : null;
  const picked = s.cur !== null ? s.answers[s.cur] : undefined;
  const answered = picked !== undefined;

  const spin = () => {
    const left = WHEEL_QUESTIONS.map((_, i) => i).filter(i => s.answers[i] === undefined);
    if (spinning || !left.length) return;
    const i = left[Math.floor(Math.random() * left.length)];
    const centre = i * STEP + STEP / 2;
    const jitter = (Math.random() - 0.5) * (STEP * 0.6);
    const target = s.rot + 360 * 5 + ((((360 - centre + jitter - s.rot) % 360) + 360) % 360);
    setSpinning(true);
    setS(v => ({ ...v, cur: i, rot: target }));
    sounds.click();
    timer.current = setTimeout(() => { setSpinning(false); sounds.correct(); }, SPIN_MS + 100);
  };

  const choose = (k: number) => {
    if (s.cur === null || answered) return;
    const ok = k === WHEEL_QUESTIONS[s.cur].a;
    api.award('wheel', String(s.cur), ok ? MOLE_GAME_TASKS.wheel.max : 0);
    setS(v => ({ ...v, answers: { ...v.answers, [v.cur!]: k } }));
    if (ok) { sounds.correct(); goldBurst(50); } else sounds.wrong();
  };

  return (
    <MoleShell meta={META} points={api.pointsOf('wheel')} onHub={onHub} onExit={onExit} onReset={onReset}>
      {s.end ? (
        <SoloResult correct={correct} total={N} points={api.pointsOf('wheel')} onHub={onHub} onExit={onExit} onReplay={onReset} />
      ) : (
        <div className="max-w-6xl mx-auto">
          <p className="mb-2 text-center text-slate-200">ظهر <b className="text-amber-300 font-display text-xl">{doneN}</b> من {N} · الإجابات الصحيحة <b className="text-amber-300 font-display text-xl">{correct}</b></p>
          <div className="grid lg:grid-cols-2 gap-5 items-start">
            <div>
              <WheelArt rot={s.rot} spinning={spinning} used={s.answers} cur={s.cur} />
              <div className="mt-3 text-center">
                <GoldBtn className="h-14 px-10 text-lg" disabled={spinning || (s.cur !== null && !answered) || doneN === N} onClick={spin}>دوّر العجلة</GoldBtn>
              </div>
            </div>
            <div aria-live="polite">
              {!q ? (
                <div className="section-card rounded-3xl p-6 text-center">
                  <p className="font-display text-2xl text-white">{spinning ? 'العجلة تدور…' : 'دوّر العجلة لتظهر بطاقة السؤال'}</p>
                  <p className="mt-2 text-slate-300 leading-loose">{META.how}</p>
                </div>
              ) : (
                <div className="section-card rounded-3xl p-4 sm:p-6 animate-in" key={s.cur}>
                  <p className="text-sm text-amber-300">السؤال {s.cur! + 1}</p>
                  <p className="mt-1 text-lg sm:text-xl leading-[2] text-white">{q.q}</p>
                  <div className="mt-3 grid gap-2.5" role="group" aria-label="الخيارات">
                    {q.o.map((o, k) => (
                      <Choice key={k} letter={LETTERS[k]} disabled={answered} onClick={() => choose(k)} className="text-base sm:text-lg"
                        state={!answered ? 'idle' : k === q.a ? 'right' : k === picked ? 'wrong' : 'dim'}><bdi>{o}</bdi></Choice>
                    ))}
                  </div>
                  {answered && (
                    <>
                      <CheerLine ok={picked === q.a} className="mt-4" />
                      <Banner tone={picked === q.a ? 'ok' : 'no'} title={picked === q.a ? 'أحسنت! +1 إجابة صحيحة' : 'إجابة غير صحيحة'} className="mt-3">
                        <p>الإجابة الصحيحة: <b className="text-amber-200">{LETTERS[q.a]}. <bdi>{q.o[q.a]}</bdi></b></p>
                      </Banner>
                      <GoldBtn className="mt-3" onClick={() => setS(v => ({ ...v, cur: null, end: doneN === N }))}>{doneN === N ? 'عرض النتيجة النهائية' : 'متابعة'}</GoldBtn>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </MoleShell>
  );
};
