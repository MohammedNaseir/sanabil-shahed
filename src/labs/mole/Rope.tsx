/**
 * شدّ الحبل | صراع المول والكتلة المولية: طالب وطالبة يتناوبان على ست مسائل خاصة (ثلاث لكل طرف).
 * الإجابة الصحيحة تسحب العلامة خطوة نحو صاحبها بعد اعتمادها والتحقق منها، والخاطئة لا تحرّكها.
 * تُسأل المسائل الست كلها، ثم يفوز من بلغت العلامةُ منطقةَ فوزه (خطوتان)، وإلا فالتعادل.
 */
import React, { useEffect, useRef, useState } from 'react';
import { MOLE_GAMES, PLAYER_COLORS, ROPE_CALCS, ROPE_SECONDS, TIE_TEXT, feminine } from './data';
import { MOLE_GAME_TASKS } from '../../content/moleTasks';
import { useSaved, type MoleApi } from './state';
import { Banner, CalcCard, DuelBoard, GoldBtn, MoleShell, NameFields, QuietBtn, ReplayBtn, goldBurst, type NavProps } from './ui';
import { RopeScene, ZONE_STEPS } from './RopeScene';
import { ropePosition, ropeWinner } from './tugRules';
import { sounds } from '../../utils/audio';

const META = MOLE_GAMES[5];
const N = ROPE_CALCS.length;
const DEFAULT_NAMES: [string, string] = ['الصقر', 'الصقورة'];
const PULL_MS = 1700;

/** 0 = الطالب، 1 = الطالبة. */
interface Save { phase: 'setup' | 'play' | 'final'; names: [string, string]; qi: number; picks: (number[] | null)[] }

const oks = (picks: (number[] | null)[]) => picks.map((p, i) => (p === null ? null : ROPE_CALCS[i].parts.every((q, k) => p[k] === q.a)));

export const Rope: React.FC<NavProps & { api: MoleApi; onReset: () => void }> = ({ api, onHub, onExit, onReset }) => {
  const [s, setS] = useSaved<Save>(api, 'rope', () => ({ phase: 'setup', names: DEFAULT_NAMES, qi: 0, picks: ROPE_CALCS.map(() => null) }),
    v => ['setup', 'play', 'final'].includes(v.phase) && v.qi >= 0 && v.qi < N && v.picks.length === N && v.names.length === 2);
  const results = oks(s.picks);
  const target = ropePosition(results);
  const [view, setView] = useState({ pos: target, effort: 0, puller: null as 0 | 1 | null });
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const stop = () => { if (timer.current) clearInterval(timer.current); timer.current = null; };
  useEffect(() => stop, []);

  const owner = (s.qi % 2) as 0 | 1;
  const picks = s.picks[s.qi];
  const pulling = view.puller !== null;
  const names: [string, string] = [s.names[0].trim() || DEFAULT_NAMES[0], s.names[1].trim() || DEFAULT_NAMES[1]];
  const correct: [number, number] = [results.filter((r, i) => r && i % 2 === 0).length, results.filter((r, i) => r && i % 2 === 1).length];
  const winner = ropeWinner(target);
  const validNames = s.names[0].trim() !== '' && s.names[1].trim() !== '' && s.names[0].trim() !== s.names[1].trim();
  const calc = ROPE_CALCS[s.qi];
  const shownCalc = owner === 1 ? { ...calc, q: feminine(calc.q) } : calc;

  /** سحبة متدرّجة من الموضع الحالي إلى الموضع الجديد مع اهتزاز الحبل تحت الشد. */
  const pull = (from: number, to: number, who: 0 | 1) => {
    stop();
    const t0 = performance.now();
    sounds.kick();
    timer.current = setInterval(() => {
      const k = Math.min(1, (performance.now() - t0) / PULL_MS);
      const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      const shakeAmt = Math.sin(k * Math.PI * 9) * 0.07 * (1 - k);
      setView(k >= 1 ? { pos: to, effort: 0, puller: null } : { pos: from + (to - from) * e + shakeAmt, effort: Math.sin(Math.PI * Math.min(1, k * 1.05)), puller: who });
      if (k >= 1) stop();
    }, 30);
  };

  const submit = (p: number[], ok: boolean) => {
    if (s.picks[s.qi] !== null) return;
    const next = s.picks.map((x, i) => (i === s.qi ? p : x));
    setS(v => ({ ...v, picks: next }));
    if (ok) { sounds.correct(); pull(target, ropePosition(oks(next)), owner); } else sounds.wrong();
  };

  const next = () => {
    if (s.qi < N - 1) { setS(v => ({ ...v, qi: v.qi + 1 })); return; }
    api.award('rope', 'done', MOLE_GAME_TASKS.rope.max);
    setS(v => ({ ...v, phase: 'final' }));
    sounds.victory();
    if (winner !== null) goldBurst(110);
  };

  // المؤقت الوحيد في المختبر: 40 ثانية لكل مسألة؛ انتهاء الوقت لا يحرّك الحبل
  const [remain, setRemain] = useState(ROPE_SECONDS * 1000);
  const submitRef = useRef(submit);
  submitRef.current = submit;
  const open = s.phase === 'play' && s.picks[s.qi] === null;
  useEffect(() => {
    if (!open) return;
    const endAt = Date.now() + ROPE_SECONDS * 1000;
    setRemain(ROPE_SECONDS * 1000);
    const t = setInterval(() => {
      const r = endAt - Date.now();
      setRemain(Math.max(0, r));
      if (r <= 0) { clearInterval(t); submitRef.current([], false); }
    }, 200);
    return () => clearInterval(t);
  }, [open, s.qi]);
  const timedOut = picks !== null && picks.length === 0;

  const ok = results[s.qi];
  const inZone = ropeWinner(target);

  return (
    <MoleShell meta={META} points={api.pointsOf('rope')} onHub={onHub} onExit={onExit} onReset={onReset}>
      {s.phase === 'setup' ? (
        <div className="max-w-5xl mx-auto">
          <div className="rounded-3xl overflow-hidden border hairline shadow-2xl"><RopeScene pos={0} effort={0} puller={null} winner={null} names={names} /></div>
          <div className="section-card rounded-3xl p-5 sm:p-7 mt-4 animate-in">
            <h2 className="font-display text-2xl text-white">كيف تلعبان؟</h2>
            <p className="mt-1 mb-4 text-[15px] leading-loose text-slate-200">{META.how}</p>
            <NameFields names={s.names} labels={['اسم الطالب (يبدأ)', 'اسم الطالبة']} colors={PLAYER_COLORS} onChange={n => setS(v => ({ ...v, names: n }))} />
            {s.names[0].trim() !== '' && s.names[0].trim() === s.names[1].trim() && <p className="mt-2 text-sm text-rose-300">اختارا اسمين مختلفين.</p>}
            <GoldBtn className="mt-5" disabled={!validNames} onClick={() => { sounds.whistle(); setS(v => ({ ...v, phase: 'play' })); }}>ابدآ الشدّ!</GoldBtn>
          </div>
        </div>
      ) : (
        <div className="max-w-5xl mx-auto">
          <DuelBoard names={names} values={correct} unit="إجابات صحيحة" colors={PLAYER_COLORS} turn={s.phase === 'play' ? owner : null}
            round={s.phase === 'play' ? Math.floor(s.qi / 2) + 1 : undefined} question={s.qi + 1} />

          <div className="rounded-3xl overflow-hidden border hairline shadow-2xl">
            <RopeScene pos={view.pos} effort={view.effort} puller={view.puller} winner={s.phase === 'final' ? winner : null} names={names} />
          </div>
          <p className="mt-2 text-center text-sm text-slate-200" aria-live="polite">
            {target === 0 ? 'العلامة في المنتصف' : <>العلامة على بُعد <b className="text-amber-300">{Math.abs(target) === 1 ? 'خطوة' : Math.abs(target) === 2 ? 'خطوتين' : '3 خطوات'}</b> نحو {target > 0 ? names[0] : names[1]}</>}
            {inZone !== null && s.phase === 'play' ? ` — داخل منطقة فوز ${names[inZone]}!` : ` · منطقة الفوز على بُعد ${ZONE_STEPS} خطوات`}
          </p>

          {s.phase === 'play' && (
            <div className="mt-3">
              {picks === null && (
                <div className={`mb-3 section-card rounded-2xl px-4 py-3 flex items-center gap-3 ${remain <= 10000 ? 'ring-2 ring-rose-400/80' : ''}`} role="timer" aria-label={`متبقٍ ${Math.ceil(remain / 1000)} ثانية`}>
                  <span className={`shrink-0 font-display text-2xl sm:text-3xl tabular-nums ${remain <= 10000 ? 'text-rose-300 animate-pulse' : 'text-amber-300'}`}>⏱ {Math.ceil(remain / 1000)}</span>
                  <div className="flex-1 h-3 rounded-full bg-white/10 overflow-hidden">
                    <div className={`h-full rounded-full transition-[width] duration-200 ${remain <= 10000 ? 'bg-rose-400' : 'bg-gradient-to-l from-amber-300 to-amber-500'}`} style={{ width: `${(remain / (ROPE_SECONDS * 1000)) * 100}%` }} />
                  </div>
                  <span className="shrink-0 text-sm text-slate-200">ثانية</span>
                </div>
              )}
              <CalcCard key={s.qi} calc={shownCalc} female={owner === 1} picked={picks} onSubmit={submit}
                heading={<>دور <b style={{ color: PLAYER_COLORS[owner] }}>{names[owner]}</b> — {owner === 1 ? 'أجيبي' : 'أجب'} لتسحب{owner === 1 ? 'ي' : ''} الحبل</>} />
              {picks !== null && !pulling && (
                <div className="mt-3 section-card rounded-3xl p-4">
                  <Banner tone={ok ? 'ok' : 'no'} title={ok ? `سحبة قوية! العلامة تقترب من ${names[owner]}` : timedOut ? '⏰ انتهى الوقت! لم يتحرك الحبل' : 'لم يتحرك الحبل'} />
                  <GoldBtn className="mt-3" onClick={next}>{s.qi < N - 1 ? `السؤال التالي ← ${names[((s.qi + 1) % 2) as 0 | 1]}` : 'إعلان النتيجة'}</GoldBtn>
                </div>
              )}
            </div>
          )}

          {s.phase === 'final' && (
            <div className="mt-3 section-card rounded-[30px] p-6 sm:p-8 text-center animate-in" role="status">
              {winner === null
                ? <p className="font-display text-3xl sm:text-4xl text-amber-300">{TIE_TEXT}</p>
                : <p className="font-display text-3xl sm:text-4xl" style={{ color: PLAYER_COLORS[winner] }}>🏆 {winner === 0 ? 'الفائز' : 'الفائزة'}: {names[winner]}</p>}
              <p className="mt-2 text-slate-100">{names[0]}: <b className="text-amber-300">{correct[0]}</b> من 3 · {names[1]}: <b className="text-amber-300">{correct[1]}</b> من 3</p>
              <p className="mt-1 text-[13px] text-slate-300">{[0, 1, 2].map(r => `الجولة ${r + 1}: ${results[2 * r] ? 1 : 0} - ${results[2 * r + 1] ? 1 : 0}`).join(' · ')}</p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <ReplayBtn onClick={onReset} />
                <QuietBtn onClick={onHub}>قائمة ألعاب المختبر</QuietBtn>
              </div>
            </div>
          )}
        </div>
      )}
    </MoleShell>
  );
};
