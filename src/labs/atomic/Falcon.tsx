/**
 * اللعبة 1 — اقتنص يا صقر الإجابة: خمس جولات؛ يختار الطالب بطاقة فينطلق الصقر بحركة طيران حقيقية نحوها
 * ويقتنصها بمخالبه (تُرفع البطاقة معه)، ثم تظهر النتيجة والتغذية الراجعة.
 */
import React, { useRef, useState } from 'react';
import { FALCON_QUESTIONS, GAMES, NO_PHRASES, OK_PHRASES } from './data';
import type { AtomicApi } from './state';
import { Banner, Choice, GoldBtn, GameIntro, GameShell, ResultCard, Txt, goldBurst } from './ui';
import { pick } from '../../engine/texts';
import { sounds } from '../../utils/audio';
import { useSafeTimeouts } from '../../utils/draft';

const META = GAMES[0];
const LETTERS = ['أ', 'ب', 'ج', 'د'];
const PTS = 10;
const FLY_MS = 900;

export const Falcon: React.FC<{ api: AtomicApi; onBack: () => void; onReset: () => void }> = ({ api, onBack, onReset }) => {
  const saved = api.data.results.falcon;
  const later = useSafeTimeouts();
  const [phase, setPhase] = useState<'intro' | 'play' | 'result'>(saved ? 'result' : 'intro');
  const [i, setI] = useState(0);
  const [pts, setPts] = useState(saved?.pts ?? 0);
  const [correctN, setCorrectN] = useState(saved?.correct ?? 0);
  const [perQ, setPerQ] = useState<number[]>([]);
  const [chosen, setChosen] = useState<number | null>(null);
  const [flying, setFlying] = useState(false);
  const [shown, setShown] = useState(false);
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const [msg, setMsg] = useState('');
  const arena = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLButtonElement | null)[]>([]);

  const q = FALCON_QUESTIONS[i];

  const pickCard = (k: number) => {
    if (chosen != null) return;
    const box = arena.current?.getBoundingClientRect();
    const card = cards.current[k]?.getBoundingClientRect();
    if (box && card) setPos({ x: card.left + card.width / 2 - (box.left + box.width / 2), y: card.top - box.top - 34 });
    setChosen(k);
    setFlying(true);
    sounds.click();
    later(() => {
      const ok = k === q.a;
      setFlying(false);
      setShown(true);
      setMsg(pick(ok ? OK_PHRASES : NO_PHRASES));
      setPerQ(a => { const n = [...a]; n[i] = ok ? PTS : 0; return n; });
      if (ok) { setPts(p => p + PTS); setCorrectN(c => c + 1); sounds.correct(); goldBurst(55); } else sounds.wrong();
    }, FLY_MS + 150);
  };

  const next = () => {
    sounds.click();
    if (i < FALCON_QUESTIONS.length - 1) {
      setI(i + 1); setChosen(null); setShown(false); setPos(null); setMsg('');
    } else {
      api.commit('falcon', Object.fromEntries(FALCON_QUESTIONS.map((_, k) => [String(k), perQ[k] ?? 0])));
      setPhase('result');
    }
  };

  return (
    <GameShell meta={META} points={pts} onBack={onBack} onReset={onReset}>
      {phase === 'intro' && <GameIntro meta={META} icon="🦅" onStart={() => setPhase('play')} />}

      {phase === 'play' && (
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between text-sm text-slate-200 mb-2">
            <span>الجولة <b className="text-amber-300 font-display text-lg">{i + 1}</b> من {FALCON_QUESTIONS.length}</span>
            <span>صحيح {correctN}</span>
          </div>
          <div className="section-card rounded-3xl p-5 sm:p-6 text-center">
            <h3 className="text-xl sm:text-2xl leading-[2] text-white">{q.q}</h3>
          </div>

          <div ref={arena} className="relative mt-3 pt-24 sm:pt-28">
            {/* الصقر: ينطلق من أعلى الساحة نحو البطاقة المختارة */}
            <div
              className="absolute top-0 z-20 pointer-events-none"
              style={{
                left: 'calc(50% - 44px)', width: 88,
                transform: pos ? `translate(${pos.x}px, ${pos.y}px) scale(${shown ? 1 : 1.1})` : 'translate(0, 0)',
                transition: `transform ${FLY_MS}ms cubic-bezier(0.55, 0.05, 0.25, 1)`,
              }}
              aria-hidden="true"
            >
              <img src="/falcon_transparent.webp" alt="" className={`w-full h-auto drop-shadow-xl ${flying ? 'falcon-flap' : ''}`} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 relative z-10" role="group" aria-label="خيارات الإجابة">
              {q.o.map((o, k) => {
                const state = !shown ? (chosen === k ? 'right' : 'idle') : k === q.a ? 'right' : k === chosen ? 'wrong' : 'dim';
                return (
                  <div key={k} style={{ transform: shown && chosen === k && k === q.a ? 'translateY(-6px)' : undefined, transition: 'transform 0.3s' }}>
                    <Choice
                      ref={el => { cards.current[k] = el; }}
                      letter={LETTERS[k]}
                      onClick={() => pickCard(k)}
                      disabled={chosen != null}
                      state={state}
                      className="min-h-[72px] text-base sm:text-lg"
                    >
                      <Txt>{o}</Txt>
                    </Choice>
                  </div>
                );
              })}
            </div>
          </div>

          {shown && (
            <>
              <Banner tone={chosen === q.a ? 'ok' : 'no'} title={`${msg}${chosen === q.a ? ` +${PTS} نقطة` : ''}`} className="mt-4">
                {chosen !== q.a && <p>الإجابة الصحيحة: <b className="text-amber-300">{LETTERS[q.a]}. <Txt>{q.o[q.a]}</Txt></b></p>}
                <p>{q.e}</p>
              </Banner>
              <GoldBtn className="mt-4" onClick={next}>{i < FALCON_QUESTIONS.length - 1 ? 'الجولة التالية' : 'عرض النتيجة'}</GoldBtn>
            </>
          )}
        </div>
      )}

      {phase === 'result' && <ResultCard title="انتهت الجولات الخمس!" pts={pts} correct={correctN} total={FALCON_QUESTIONS.length} onBack={onBack} />}
    </GameShell>
  );
};
