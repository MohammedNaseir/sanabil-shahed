/**
 * اللعبة 2 — خَمِّن مَن أنا؟: أربعة صناديق مرقمة؛ يفتح الطالب أي صندوق فينفتح بحركة ويظهر وصف المصطلح،
 * ثم يختار المصطلح من قائمة جاهزة (بلا كتابة). لكل صندوق محاولة واحدة، ولا تُحتسب نقاط إضافية بإعادة فتحه.
 */
import React, { useState } from 'react';
import { BOX_QUESTIONS, GAMES, NO_PHRASES, OK_PHRASES, type GameId } from './data';
import type { IsoApi } from './state';
import { Banner, Choice, GOLD, GoldBtn, GameShell, ResultCard, goldBurst } from './ui';
import { pick } from '../../engine/texts';
import { sounds } from '../../utils/audio';

const META = GAMES[1];
const PTS = 15;

const Crate: React.FC<{ n: number; state: 'closed' | 'open' | 'ok' | 'no'; big?: boolean }> = ({ n, state, big }) => {
  const open = state !== 'closed';
  const body = state === 'ok' ? '#c8962e' : state === 'no' ? '#7a2a3d' : '#1f3f99';
  return (
    <svg viewBox="0 0 200 180" className={`w-full h-auto ${big ? '' : ''}`} role="img" aria-label={`الصندوق ${n}: ${state === 'closed' ? 'مغلق' : state === 'open' ? 'مفتوح' : state === 'ok' ? 'حُلّ بنجاح' : 'حُلّ بخطأ'}`}>
      <defs><radialGradient id={`bx-g-${n}`}><stop offset="0" stopColor="#f6e2a8" stopOpacity="0.95" /><stop offset="1" stopColor="#ddb455" stopOpacity="0" /></radialGradient></defs>
      <g opacity={open ? 1 : 0} style={{ transition: 'opacity 0.6s 0.3s' }}>
        <circle cx="100" cy="74" r="66" fill={`url(#bx-g-${n})`} />
        <text x="100" y="82" textAnchor="middle" fontSize="40" fontWeight="800" fill="#fff6dc" fontFamily="Cairo, sans-serif">؟</text>
      </g>
      <rect x="26" y="88" width="148" height="76" rx="8" fill={body} stroke={GOLD} strokeWidth="4" />
      <path d="M26 112 H174 M26 138 H174" stroke="#0b1838" strokeOpacity="0.4" strokeWidth="3" />
      <rect x="86" y="96" width="28" height="30" rx="5" fill={GOLD} stroke="#a87d2c" strokeWidth="2" />
      <text x="100" y="156" textAnchor="middle" fontSize="38" fontWeight="800" fill="#fff6dc" fontFamily="Cairo, sans-serif">{n}</text>
      <g style={{ transform: open ? 'rotate(-52deg)' : 'rotate(0deg)', transformOrigin: '26px 88px', transition: 'transform 0.9s cubic-bezier(0.3, 1.3, 0.5, 1)' }}>
        <path d="M26 88 V70 Q26 46 100 46 Q174 46 174 70 V88 Z" fill={state === 'ok' ? '#e0b34c' : state === 'no' ? '#93374c' : '#2a4fb0'} stroke={GOLD} strokeWidth="4" strokeLinejoin="round" />
        <path d="M26 72 H174" stroke={GOLD} strokeWidth="3" />
      </g>
    </svg>
  );
};

export const Boxes: React.FC<{ api: IsoApi; onHub: () => void; onGo: (g: GameId) => void; onReset: () => void }> = ({ api, onHub, onGo, onReset }) => {
  const saved = api.data.results.box;
  const [answers, setAnswers] = useState<Record<number, number>>({}); // الصندوق → فهرس الخيار المختار
  const [active, setActive] = useState<number | null>(null);
  const [fb, setFb] = useState('');
  const [finished, setFinished] = useState(Boolean(saved));

  const doneN = Object.keys(answers).length;
  const correctN = saved ? saved.correct : BOX_QUESTIONS.filter((q, i) => answers[i] === q.a).length;
  const pts = saved ? saved.pts : correctN * PTS;
  const q = active != null ? BOX_QUESTIONS[active] : null;
  const answered = active != null && answers[active] !== undefined;

  const choose = (i: number) => {
    if (active == null || answers[active] !== undefined) return;
    const ok = i === BOX_QUESTIONS[active].a;
    const next = { ...answers, [active]: i };
    setAnswers(next);
    setFb(pick(ok ? OK_PHRASES : NO_PHRASES));
    if (ok) { sounds.correct(); sounds.vaultOpen(); goldBurst(60); } else sounds.wrong();
    if (Object.keys(next).length === BOX_QUESTIONS.length) {
      api.commit('box', Object.fromEntries(BOX_QUESTIONS.map((bq, k) => [String(k), next[k] === bq.a ? PTS : 0])));
    }
  };

  const stateOf = (k: number): 'closed' | 'open' | 'ok' | 'no' =>
    answers[k] !== undefined ? (answers[k] === BOX_QUESTIONS[k].a ? 'ok' : 'no') : active === k ? 'open' : 'closed';

  return (
    <GameShell meta={META} points={pts} done={api.data.results} onHub={onHub} onGo={onGo} onReset={onReset}>
      {finished && saved ? (
        <ResultCard title="فتحتَ الصناديق الأربعة!" pts={saved.pts} correct={saved.correct} total={saved.total} onHub={onHub} onReplay={onReset} onNext={() => onGo('balloon')} nextLabel="اقتَنِص الإجابة!" />
      ) : (
        <div className="max-w-5xl mx-auto">
          <p className="mb-3 text-center text-slate-200">حُلّ <b className="text-amber-300 font-display text-xl">{doneN}</b> من 4 · اختر أي صندوق</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-5" role="group" aria-label="الصناديق">
            {BOX_QUESTIONS.map((_, k) => (
              <button key={k} type="button" onClick={() => { sounds.click(); setActive(k); setFb(''); }} aria-pressed={active === k}
                className={`rounded-3xl p-2 border-2 transition-colors ${active === k ? 'border-amber-400 bg-amber-400/10' : answers[k] !== undefined ? (answers[k] === BOX_QUESTIONS[k].a ? 'border-amber-400/50' : 'border-rose-400/50') : 'border-white/15 hover:border-amber-400/60'}`}>
                <Crate n={k + 1} state={stateOf(k)} />
                <p className="font-display text-lg text-white">الصندوق {k + 1}{answers[k] !== undefined ? (answers[k] === BOX_QUESTIONS[k].a ? ' ✓' : ' ✕') : ''}</p>
              </button>
            ))}
          </div>

          {q && active != null && (
            <div className="mt-5 section-card rounded-3xl p-5 sm:p-7 animate-in" aria-label={`محتوى الصندوق ${active + 1}`}>
              <p className="text-[13px] text-amber-300">الصندوق {active + 1} — من أنا؟</p>
              <p className="mt-2 text-xl sm:text-2xl leading-[2] text-white">«{q.desc}»</p>
              <div className="mt-4 grid sm:grid-cols-2 gap-2.5">
                {q.o.map((o, i) => (
                  <Choice key={i} onClick={() => choose(i)} disabled={answered} className="text-lg justify-center text-center"
                    state={!answered ? 'idle' : i === q.a ? 'right' : i === answers[active] ? 'wrong' : 'dim'}>{o}</Choice>
                ))}
              </div>
              {answered && (
                <Banner tone={answers[active] === q.a ? 'ok' : 'no'} title={`${fb}${answers[active] === q.a ? ` +${PTS} نقطة` : ''}`} className="mt-4">
                  <p>المصطلح الصحيح: <b className="text-amber-300 font-display text-xl">{q.o[q.a]}</b></p>
                  <p>التعريف: {q.desc}</p>
                </Banner>
              )}
              {!answered && <p className="mt-3 text-[12px] text-slate-400">لكل صندوق محاولة واحدة؛ لا نقاط إضافية بإعادة فتحه.</p>}
            </div>
          )}

          {doneN === BOX_QUESTIONS.length && (
            <div className="mt-5 text-center"><GoldBtn onClick={() => setFinished(true)}>عرض النتيجة النهائية</GoldBtn></div>
          )}
        </div>
      )}
    </GameShell>
  );
};
