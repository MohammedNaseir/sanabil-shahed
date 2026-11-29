/**
 * اللعبة 3 — اقتَنِص الإجابة!: سؤال تفسير وبالونات ملوّنة تطفو، كل بالون يحمل إجابة.
 * عند البالون الصحيح يطير صقر الكيمياء إليه ويقتنصه فينفجر ويظهر التفسير كاملًا؛ وعند الخطأ يهتز البالون
 * وتتاح فرصة أخرى. النقاط: 15 من المحاولة الأولى، 8 بعد خطأ. موضع الإجابة الصحيحة يتغير في كل جولة.
 */
import React, { useMemo, useRef, useState } from 'react';
import { BALLOON_QUESTIONS, GAMES, NO_PHRASES, OK_PHRASES, type GameId } from './data';
import type { IsoApi } from './state';
import { Banner, GoldBtn, GameShell, ResultCard, Txt, goldBurst } from './ui';
import { shuffle } from '../../engine/shared';
import { pick } from '../../engine/texts';
import { sounds } from '../../utils/audio';
import { useSafeTimeouts } from '../../utils/draft';

const META = GAMES[2];
const FIRST = 15;
const RETRY = 8;
const FLY_MS = 950;
const COLORS = [
  { bg: 'linear-gradient(150deg,#4a7be6,#1f3f99)', ink: '#fff' },
  { bg: 'linear-gradient(150deg,#f3d892,#c08f33)', ink: '#0b1838' },
  { bg: 'linear-gradient(150deg,#6f5bd0,#3b2c8f)', ink: '#fff' },
  { bg: 'linear-gradient(150deg,#d9495f,#8f1f36)', ink: '#fff' },
];

const Round: React.FC<{ idx: number; avoid: number | null; onSolved: (pts: number, pos: number) => void; onNext: () => void; last: boolean }> = ({ idx, avoid, onSolved, onNext, last }) => {
  const item = BALLOON_QUESTIONS[idx];
  const later = useSafeTimeouts();
  /** order[k] = رقم الإجابة على البالون k (0 = الصحيحة)، ويُخلط في كل جولة. */
  const order = useMemo(() => {
    let o = shuffle([0, 1, 2, 3]);
    // موضع الإجابة الصحيحة يتغير من جولة إلى أخرى دائمًا
    while (avoid != null && o.indexOf(0) === avoid) o = shuffle([0, 1, 2, 3]);
    return o;
  }, [idx]); // eslint-disable-line react-hooks/exhaustive-deps
  const texts = [item.correct, ...item.wrong];
  const [wrongPicked, setWrongPicked] = useState<number[]>([]);
  const [flying, setFlying] = useState<number | null>(null);
  const [solved, setSolved] = useState(false);
  const [shakeIdx, setShakeIdx] = useState<number | null>(null);
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const [msg, setMsg] = useState<{ tone: 'ok' | 'no'; text: string } | null>(null);
  const falcon = useRef<HTMLDivElement>(null);
  const balloons = useRef<(HTMLButtonElement | null)[]>([]);

  const pickBalloon = (k: number) => {
    if (solved || flying != null || wrongPicked.includes(k)) return;
    if (order[k] === 0) {
      const f = falcon.current?.getBoundingClientRect();
      const b = balloons.current[k]?.getBoundingClientRect();
      if (f && b) setPos({ x: b.left + b.width / 2 - (f.left + f.width / 2), y: b.top + b.height * 0.6 - (f.top + f.height / 2) });
      setFlying(k);
      sounds.click();
      later(() => {
        setSolved(true);
        const pts = wrongPicked.length === 0 ? FIRST : RETRY;
        sounds.correct(); goldBurst(60);
        setMsg({ tone: 'ok', text: `${pick(OK_PHRASES)} +${pts} نقطة` });
        onSolved(pts, k);
      }, FLY_MS + 120);
    } else {
      sounds.wrong();
      setWrongPicked(w => [...w, k]);
      setShakeIdx(k);
      setMsg({ tone: 'no', text: pick(NO_PHRASES) });
      later(() => setShakeIdx(null), 600);
    }
  };

  return (
    <div className="space-y-4">
      <div className="section-card rounded-3xl p-5 sm:p-6">
        <p className="text-[13px] text-amber-300">فسّر تفسيرًا كيميائيًا</p>
        <h3 className="mt-2 text-xl sm:text-2xl leading-[2] text-white">{item.q}</h3>
      </div>

      <div className="relative pb-28 sm:pb-32">
        <div className="grid md:grid-cols-2 gap-x-5 gap-y-9 px-1" role="group" aria-label="البالونات">
          {order.map((ans, k) => {
            const col = COLORS[k % COLORS.length];
            const wrong = wrongPicked.includes(k);
            const popped = solved && ans === 0;
            return (
              <div key={k} className="relative flex justify-center" style={{ animation: `balloon-float ${4 + (k % 3) * 0.7}s ease-in-out ${k * 0.35}s infinite` }}>
                <button
                  ref={el => { balloons.current[k] = el; }}
                  type="button"
                  onClick={() => pickBalloon(k)}
                  disabled={solved || flying != null || wrong}
                  aria-label={`بالون ${k + 1}`}
                  className={`relative w-full max-w-[460px] min-h-[150px] px-6 py-5 text-right text-[15px] sm:text-[16px] leading-[1.9] shadow-2xl transition-[filter,opacity] ${popped ? 'balloon-pop' : ''} ${wrong ? 'opacity-45 grayscale-[0.6]' : 'hover:brightness-110'} ${flying === k ? 'ring-4 ring-amber-300' : ''}`}
                  style={{ background: wrong ? 'linear-gradient(150deg,#7a2a3d,#4a1624)' : col.bg, color: wrong ? '#fecdd3' : col.ink, borderRadius: '50% 50% 48% 48% / 56% 56% 44% 44%', animation: shakeIdx === k ? 'shake 0.45s' : undefined }}
                >
                  <span className="block" dir="rtl"><Txt>{texts[ans]}</Txt></span>
                </button>
                <span className="absolute -bottom-6 left-1/2 w-px h-6 bg-white/40" aria-hidden="true" />
              </div>
            );
          })}
        </div>

        {/* صقور الكيمياء المعتمد: يطير نحو البالون الصحيح */}
        <div
          ref={falcon}
          className={`absolute bottom-0 left-1/2 -ml-[46px] w-[92px] z-20 pointer-events-none ${flying == null && !solved ? 'falcon-idle' : ''}`}
          style={{ transform: pos ? `translate(${pos.x}px, ${pos.y}px) scale(${solved ? 0.9 : 1.05})` : 'none', transition: `transform ${FLY_MS}ms cubic-bezier(0.55, 0.05, 0.25, 1)` }}
          aria-hidden="true"
        >
          <img src="/falcon_transparent.webp" alt="" className={`w-full h-auto drop-shadow-xl ${flying != null && !solved ? 'falcon-flap' : ''}`} style={{ animation: shakeIdx != null ? 'shake 0.45s' : undefined }} />
        </div>
      </div>

      {msg && <Banner tone={msg.tone}>{msg.text}</Banner>}

      {solved && (
        <div className="rounded-2xl border-2 border-amber-400/70 bg-amber-400/10 p-5 animate-in" style={{ boxShadow: '0 0 24px rgba(221,180,85,0.22)' }}>
          <p className="font-display text-xl text-amber-300">✅ التفسير الكامل</p>
          <p className="mt-2 text-[17px] sm:text-xl leading-[2.1] text-white">{item.correct}</p>
        </div>
      )}
      {solved && <GoldBtn onClick={onNext}>{last ? 'عرض النتيجة' : 'التحدي التالي'}</GoldBtn>}
    </div>
  );
};

export const Balloons: React.FC<{ api: IsoApi; onHub: () => void; onGo: (g: GameId) => void; onReset: () => void }> = ({ api, onHub, onGo, onReset }) => {
  const saved = api.data.results.balloon;
  const [idx, setIdx] = useState(0);
  const [per, setPer] = useState<number[]>([]);
  const [lastPos, setLastPos] = useState<number | null>(null);
  const [finished, setFinished] = useState(Boolean(saved));
  const pts = saved ? saved.pts : per.reduce((a, b) => a + (b ?? 0), 0);

  return (
    <GameShell meta={META} points={pts} done={api.data.results} onHub={onHub} onGo={onGo} onReset={onReset}>
      {finished && saved ? (
        <ResultCard title="اقتنصتَ التفسيرات الستة!" pts={saved.pts} correct={saved.correct} total={saved.total} onHub={onHub} onReplay={onReset} onNext={() => onGo('match')} nextLabel="مباراة الصقور" />
      ) : (
        <div className="max-w-5xl mx-auto">
          <p className="mb-3 text-center text-slate-200" aria-live="polite">السؤال <b className="text-amber-300 font-display text-xl">{idx + 1}</b> من {BALLOON_QUESTIONS.length}</p>
          <Round key={idx} idx={idx} avoid={lastPos} last={idx === BALLOON_QUESTIONS.length - 1}
            onSolved={(p, pos) => { setPer(a => { const n = [...a]; n[idx] = p; return n; }); setLastPos(pos); }}
            onNext={() => {
              if (idx < BALLOON_QUESTIONS.length - 1) { setIdx(idx + 1); return; }
              api.commit('balloon', Object.fromEntries(BALLOON_QUESTIONS.map((_, k) => [String(k), per[k] ?? 0])));
              setFinished(true);
            }} />
        </div>
      )}
    </GameShell>
  );
};
