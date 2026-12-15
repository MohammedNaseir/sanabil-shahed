/**
 * الصندوق | المصطلح العلمي: ستة صناديق كيميائية ثلاثية الأبعاد؛ يفتح الطالب أيًّا منها فيرتفع الغطاء
 * وتظهر بطاقة التعريف، ثم يختار المصطلح من المصطلحات الستة. محاولة واحدة لكل صندوق.
 */
import React, { useState } from 'react';
import { BOX_TERMS, MOLE_GAMES } from './data';
import { MOLE_GAME_TASKS } from '../../content/moleTasks';
import { useSaved, type MoleApi } from './state';
import { Banner, CheerLine, Choice, GoldBtn, MoleShell, SoloResult, goldBurst, type NavProps } from './ui';
import { shuffle } from '../../engine/shared';
import { sounds } from '../../utils/audio';

const META = MOLE_GAMES[1];
const N = BOX_TERMS.length;

interface Save { order: number[]; answers: Record<number, number>; active: number | null; end: boolean }

const Crate: React.FC<{ n: number; open: boolean; result: boolean | null }> = ({ n, open, result }) => (
  <div className={`mole-box ${open ? 'is-open' : ''} ${result === true ? 'is-ok' : result === false ? 'is-no' : ''}`} aria-hidden="true">
    <div className="mole-cube">
      <div className="mole-face mole-back" />
      <div className="mole-face mole-inside"><span>{result === null ? '؟' : result ? '✓' : '✕'}</span></div>
      <div className="mole-face mole-left" />
      <div className="mole-face mole-right" />
      <div className="mole-face mole-front">
        <svg viewBox="0 0 40 44" className="w-8 h-9"><path d="M15 3 H25 M17 3 V16 L6 36 Q4 41 9 41 H31 Q36 41 34 36 L23 16 V3" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /><path d="M11 30 H29 L33 38 H7 Z" fill="currentColor" opacity="0.7" /></svg>
        <span className="font-display text-2xl leading-none">{n}</span>
      </div>
      <div className="mole-face mole-lid" />
    </div>
  </div>
);

export const Boxes: React.FC<NavProps & { api: MoleApi; onReset: () => void }> = ({ api, onHub, onExit, onReset }) => {
  const [s, setS] = useSaved<Save>(api, 'box', () => ({ order: shuffle(BOX_TERMS.map((_, i) => i)), answers: {}, active: null, end: false }),
    v => Array.isArray(v.order) && v.order.length === N && new Set(v.order).size === N && v.order.every(i => i >= 0 && i < N) && !!v.answers);
  // حفظ ترتيب الصناديق من أول فتح
  const [saved0] = useState(() => api.load('box'));
  React.useEffect(() => { if (!saved0) api.save('box', s); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const doneN = Object.keys(s.answers).length;
  const correct = Object.entries(s.answers).filter(([b, t]) => s.order[Number(b)] === t).length;
  const item = s.active !== null ? BOX_TERMS[s.order[s.active]] : null;
  const picked = s.active !== null ? s.answers[s.active] : undefined;
  const answered = picked !== undefined;
  const right = s.active !== null ? s.order[s.active] : -1;

  const open = (box: number) => { sounds.click(); if (s.answers[box] === undefined) sounds.vaultOpen(); setS(v => ({ ...v, active: box })); };

  const choose = (term: number) => {
    if (s.active === null || answered) return;
    const ok = term === right;
    api.award('box', String(s.active), ok ? MOLE_GAME_TASKS.box.max : 0);
    setS(v => ({ ...v, answers: { ...v.answers, [v.active!]: term } }));
    if (ok) { sounds.correct(); goldBurst(50); } else sounds.wrong();
  };

  return (
    <MoleShell meta={META} points={api.pointsOf('box')} onHub={onHub} onExit={onExit} onReset={onReset}>
      {s.end ? (
        <SoloResult correct={correct} total={N} points={api.pointsOf('box')} onHub={onHub} onExit={onExit} onReplay={onReset} />
      ) : (
        <div className="max-w-5xl mx-auto">
          <p className="mb-3 text-center text-slate-200">فُتح <b className="text-amber-300 font-display text-xl">{doneN}</b> من {N} · الإجابات الصحيحة <b className="text-amber-300 font-display text-xl">{correct}</b></p>
          <div className="grid grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-4" role="group" aria-label="الصناديق">
            {s.order.map((term, box) => {
              const ans = s.answers[box];
              return (
                <button key={box} type="button" onClick={() => open(box)} aria-pressed={s.active === box}
                  aria-label={`الصندوق ${box + 1}${ans === undefined ? '' : ans === term ? ' (إجابة صحيحة)' : ' (إجابة خاطئة)'}`}
                  className={`rounded-3xl pt-2 pb-1 border-2 transition-colors ${s.active === box ? 'border-amber-400 bg-amber-400/10' : 'border-transparent hover:border-amber-400/50'}`}>
                  <Crate n={box + 1} open={s.active === box || ans !== undefined} result={ans === undefined ? null : ans === term} />
                </button>
              );
            })}
          </div>

          {item && s.active !== null && (
            <div className="mt-5 section-card rounded-3xl p-5 sm:p-7 animate-in" key={s.active}>
              <p className="text-sm text-amber-300">الصندوق {s.active + 1} — ما المصطلح العلمي؟</p>
              <p className="mt-2 text-lg sm:text-2xl leading-[2] text-white">{item.def}</p>
              <div className="mt-4 grid sm:grid-cols-2 gap-2.5" role="group" aria-label="المصطلحات">
                {BOX_TERMS.map((t, i) => (
                  <Choice key={i} onClick={() => choose(i)} disabled={answered} className="text-base sm:text-lg text-center"
                    state={!answered ? 'idle' : i === right ? 'right' : i === picked ? 'wrong' : 'dim'}>{t.term}</Choice>
                ))}
              </div>
              {answered && <CheerLine key={s.active ?? -1} ok={picked === right} className="mt-4" />}
              {answered && (
                <Banner tone={picked === right ? 'ok' : 'no'} title={picked === right ? 'أحسنت! إجابة صحيحة' : 'إجابة غير صحيحة'} className="mt-3">
                  <p>المصطلح الصحيح: <b className="text-amber-300 font-display text-xl">{item.term}</b></p>
                </Banner>
              )}
              {!answered && <p className="mt-3 text-[13px] text-slate-400">لكل صندوق محاولة واحدة.</p>}
            </div>
          )}

          {doneN === N && <div className="mt-5 text-center"><GoldBtn onClick={() => setS(v => ({ ...v, end: true }))}>عرض النتيجة النهائية</GoldBtn></div>}
        </div>
      )}
    </MoleShell>
  );
};
