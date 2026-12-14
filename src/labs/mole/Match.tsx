/**
 * مباراة الصقور بالكرة — تحدّي الأولاد: طالبان يتناوبان على ست مسائل (3 جولات × سؤالان).
 * الإجابة الصحيحة تمنح صاحبها تسديدة يصوّبها بنفسه، والخاطئة لا تمنحه فرصة. لا تتحرك لوحة النتائج
 * إلا بعد أن تعبر الكرة خط المرمى بكاملها داخل القائمين وتحت العارضة (shootout.ts).
 */
import React, { useEffect, useRef, useState } from 'react';
import { MATCH_CALCS, MOLE_GAMES, PLAYER_COLORS, TIE_TEXT } from './data';
import { MOLE_GAME_TASKS } from '../../content/moleTasks';
import { useSaved, type MoleApi } from './state';
import { Banner, CalcCard, DuelBoard, GoldBtn, MoleShell, NameFields, QuietBtn, ReplayBtn, goldBurst, type NavProps } from './ui';
import { LINE_T, SHOT_TEXT, ballAt, clampAim, isFullyIn, makeShot, type Aim, type Shot } from './shootout';
import { AimMark, Backdrop, BallFig, Frame, KeeperFig, Net, SCENE, ShooterFig, unprojectAtLine } from './PenaltyScene';
import { sounds } from '../../utils/audio';

const META = MOLE_GAMES[3];
const N = MATCH_CALCS.length;
const DEFAULT_NAMES: [string, string] = ['الصقر الأول', 'الصقر الثاني'];
const RUN_MS = 900;
const FLY_MS = 1500;

interface Save {
  phase: 'setup' | 'play' | 'final';
  names: [string, string];
  qi: number;
  picks: (number[] | null)[];
  shots: (Shot | null)[];
}

const fresh = (names = DEFAULT_NAMES): Save => ({ phase: 'setup', names, qi: 0, picks: MATCH_CALCS.map(() => null), shots: MATCH_CALCS.map(() => null) });

const TARGETS: { label: string; aim: Aim }[] = [
  { label: 'أعلى اليسار', aim: { x: -3.5, y: 2.35 } }, { label: 'أعلى الوسط', aim: { x: 0, y: 2.35 } }, { label: 'أعلى اليمين', aim: { x: 3.5, y: 2.35 } },
  { label: 'أسفل اليسار', aim: { x: -3.5, y: 0.5 } }, { label: 'أسفل الوسط', aim: { x: 0, y: 0.5 } }, { label: 'أسفل اليمين', aim: { x: 3.5, y: 0.5 } },
];

export const Match: React.FC<NavProps & { api: MoleApi; onReset: () => void }> = ({ api, onHub, onExit, onReset }) => {
  const [s, setS] = useSaved<Save>(api, 'match', () => fresh(),
    v => ['setup', 'play', 'final'].includes(v.phase) && v.qi >= 0 && v.qi < N && v.picks.length === N && v.shots.length === N && v.names.length === 2);
  const [aim, setAim] = useState<Aim>({ x: 3, y: 1.8 });
  /** t = تقدّم التسديدة (null: لا حركة)، run = تقدّم ركضة اللاعب. */
  const [anim, setAnim] = useState<{ run: number; t: number } | null>(null);
  const [shake, setShake] = useState(0);
  const [counted, setCounted] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const stop = () => { if (timer.current) clearInterval(timer.current); timer.current = null; };
  useEffect(() => stop, []);

  const owner = (s.qi % 2) as 0 | 1;
  const picks = s.picks[s.qi];
  const shot = s.shots[s.qi];
  const answeredOk = picks !== null && MATCH_CALCS[s.qi].parts.every((p, i) => picks[i] === p.a);
  const aiming = s.phase === 'play' && answeredOk && !shot;
  const settled = picks !== null && !anim && (!answeredOk || shot !== null);
  const names: [string, string] = [s.names[0].trim() || DEFAULT_NAMES[0], s.names[1].trim() || DEFAULT_NAMES[1]];

  // الأهداف = التسديدات التي دخلت فعلاً؛ تسديدة قيد الحركة لا تُحسب قبل عبورها الخط
  const goals: [number, number] = [0, 0];
  s.shots.forEach((sh, i) => { if (sh?.result === 'goal' && !(anim && i === s.qi && !counted)) goals[i % 2]++; });
  const correct: [number, number] = [0, 0];
  s.picks.forEach((p, i) => { if (p && MATCH_CALCS[i].parts.every((q, k) => p[k] === q.a)) correct[i % 2]++; });

  const validNames = s.names[0].trim() !== '' && s.names[1].trim() !== '' && s.names[0].trim() !== s.names[1].trim();

  const shoot = () => {
    if (!aiming || anim) return;
    const made = makeShot(aim, Math.random());
    setCounted(false);
    setAnim({ run: 0, t: 0 });
    setS(v => ({ ...v, shots: v.shots.map((x, i) => (i === v.qi ? made : x)) }));
    sounds.whistle();
    const t0 = performance.now();
    let kicked = false, scored = false, ended = false;
    stop();
    timer.current = setInterval(() => {
      const el = performance.now() - t0;
      const run = Math.min(1, el / RUN_MS);
      const t = Math.max(0, Math.min(1, (el - RUN_MS) / FLY_MS));
      if (run >= 1 && !kicked) { kicked = true; sounds.kick(); }
      if (!scored && made.result === 'goal' && isFullyIn(ballAt(made, t))) {
        scored = true;
        setCounted(true);
        setShake(x => x + 1);
        sounds.applause(2.2);
        goldBurst(70);
      }
      setAnim({ run, t });
      if (t >= 1 && !ended) {
        ended = true;
        stop();
        if (made.result !== 'goal') sounds.wrong();
        setTimeout(() => setAnim(null), 700);
      }
    }, 30);
  };

  const submit = (p: number[], ok: boolean) => {
    if (ok) sounds.correct(); else sounds.wrong();
    setAim({ x: 3, y: 1.8 });
    setS(v => ({ ...v, picks: v.picks.map((x, i) => (i === v.qi ? p : x)) }));
  };

  const next = () => {
    if (s.qi < N - 1) { setS(v => ({ ...v, qi: v.qi + 1 })); return; }
    api.award('match', 'done', MOLE_GAME_TASKS.match.max);
    setS(v => ({ ...v, phase: 'final' }));
    sounds.victory();
    if (goals[0] !== goals[1]) goldBurst(100);
  };

  const onPick = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!aiming || anim) return;
    const r = e.currentTarget.getBoundingClientRect();
    setAim(clampAim(unprojectAtLine(((e.clientX - r.left) / r.width) * SCENE.w, ((e.clientY - r.top) / r.height) * SCENE.h)));
  };

  const ball = shot ? ballAt(shot, anim ? anim.t : 1) : ballAt({ aim, keeper: { x: 0, y: 1 }, result: 'goal' }, 0);
  const dive = shot ? Math.max(0, Math.min(1, (anim ? anim.t : 1) / LINE_T - 0.15) / 0.85) : 0;
  const winner = goals[0] === goals[1] ? null : goals[0] > goals[1] ? 0 : 1;

  return (
    <MoleShell meta={META} points={api.pointsOf('match')} onHub={onHub} onExit={onExit} onReset={onReset}>
      {s.phase === 'setup' && (
        <div className="section-card rounded-3xl p-5 sm:p-7 max-w-3xl mx-auto animate-in">
          <h2 className="font-display text-2xl text-white">كيف تلعبان؟</h2>
          <p className="mt-1 mb-4 text-[15px] leading-loose text-slate-200">{META.how}</p>
          <NameFields names={s.names} labels={['اسم الطالب الأول (الزي الذهبي)', 'اسم الطالب الثاني (الزي الأزرق)']} colors={PLAYER_COLORS} onChange={n => setS(v => ({ ...v, names: n }))} />
          {s.names[0].trim() !== '' && s.names[0].trim() === s.names[1].trim() && <p className="mt-2 text-sm text-rose-300">اختر اسمين مختلفين.</p>}
          <GoldBtn className="mt-5" disabled={!validNames} onClick={() => { sounds.whistle(); setS(v => ({ ...v, phase: 'play' })); }}>⚽ ابدأ المباراة</GoldBtn>
        </div>
      )}

      {s.phase !== 'setup' && (
        <div className="max-w-5xl mx-auto">
          <DuelBoard names={names} values={goals} unit="أهداف" colors={PLAYER_COLORS} turn={s.phase === 'play' ? owner : null}
            notes={[`أهداف · إجابات صحيحة ${correct[0]}`, `أهداف · إجابات صحيحة ${correct[1]}`]}
            round={s.phase === 'play' ? Math.floor(s.qi / 2) + 1 : undefined} question={s.qi + 1} />

          {s.phase === 'play' && (
            <CalcCard key={s.qi} calc={MATCH_CALCS[s.qi]} picked={picks} onSubmit={submit}
              heading={<>دور <b style={{ color: PLAYER_COLORS[owner] }}>{names[owner]}</b> — أجب عن المطلوب</>} />
          )}

          <div className="mt-3 relative rounded-3xl overflow-hidden border hairline shadow-2xl bg-slate-950">
            <svg viewBox={`0 0 ${SCENE.w} ${SCENE.h}`} className={`w-full h-auto block ${aiming && !anim ? 'cursor-crosshair touch-none' : ''}`} role="img" aria-label="ملعب ركلة الجزاء: المرمى والحارس واللاعب والكرة" onPointerDown={onPick}>
              <Backdrop cheer={counted && !!anim} />
              <Net shake={shake} />
              {ball.d < 0 && <BallFig {...ball} spin={(anim?.t ?? 1) * 900} />}
              <Frame />
              <KeeperFig x={shot?.keeper.x ?? 0} y={shot?.keeper.y ?? 1} dive={dive} />
              {ball.d >= 0 && <BallFig {...ball} spin={(anim?.t ?? 0) * 900} />}
              {aiming && !anim && <AimMark aim={aim} />}
              <ShooterFig color={PLAYER_COLORS[owner]} num={owner === 0 ? '9' : '10'} name={names[owner]}
                run={anim ? anim.run : shot ? 1 : 0} kick={anim ? (anim.run < 1 ? -0.4 * anim.run : Math.max(0, 1 - anim.t * 3)) : 0} cheer={counted && !!anim} />
            </svg>
            {anim && counted && (
              <div className="mass-goal absolute inset-0 grid place-items-center pointer-events-none" aria-hidden="true">
                <p className="font-display text-6xl sm:text-8xl text-amber-300" style={{ textShadow: '0 0 30px rgba(221,180,85,0.95), 0 5px 0 #0b1838' }}>هــــــــدف!</p>
              </div>
            )}
          </div>

          {aiming && !anim && (
            <div className="mt-3 section-card rounded-3xl p-4 text-center animate-in">
              <p className="font-display text-xl text-white">فرصة التسديد لك يا {names[owner]}!</p>
              <p className="text-[14px] text-slate-300">المس المكان الذي تريده في المشهد، أو اختر من الأزرار، ثم سدّد.</p>
              <div className="mt-3 grid grid-cols-3 gap-2 max-w-md mx-auto" dir="ltr" role="group" aria-label="اتجاه التصويب">
                {TARGETS.map(t => (
                  <button key={t.label} type="button" dir="rtl" aria-pressed={aim.x === t.aim.x && aim.y === t.aim.y} onClick={() => setAim(t.aim)}
                    className={`h-11 rounded-xl border text-sm text-white ${aim.x === t.aim.x && aim.y === t.aim.y ? 'border-amber-400 bg-amber-400/20' : 'border-white/20 hover:border-amber-400/60'}`}>{t.label}</button>
                ))}
              </div>
              <GoldBtn className="mt-3 h-14 px-10 text-lg" onClick={shoot}>⚽ سدّد الكرة</GoldBtn>
            </div>
          )}

          {s.phase === 'play' && settled && (
            <div className="mt-3 section-card rounded-3xl p-4 sm:p-5 animate-in">
              <Banner tone={shot?.result === 'goal' ? 'ok' : 'no'} title={shot ? SHOT_TEXT[shot.result] : 'لا تسديدة: الإجابة غير صحيحة فلم تُتح فرصة التسجيل.'} />
              <GoldBtn className="mt-3" onClick={next}>{s.qi < N - 1 ? `السؤال التالي ← ${names[((s.qi + 1) % 2) as 0 | 1]}` : 'صافرة النهاية'}</GoldBtn>
            </div>
          )}

          {s.phase === 'play' && (
            <p className="mt-2 text-center text-[13px] text-slate-400">نتيجة الجولات (أهداف): {[0, 1, 2].map(r => `ج${r + 1}: ${[2 * r, 2 * r + 1].filter(i => i <= s.qi && s.shots[i]?.result === 'goal' && !(anim && i === s.qi)).length}`).join(' · ')}</p>
          )}

          {s.phase === 'final' && (
            <div className="mt-3 section-card rounded-[30px] p-6 sm:p-8 text-center animate-in" role="status">
              <p className="text-sm text-amber-300">انتهت المباراة</p>
              <p className="mt-2 font-display text-2xl sm:text-4xl text-white">{names[0]} <bdi className="text-amber-300 tabular-nums">{goals[0]}</bdi> — <bdi className="text-amber-300 tabular-nums">{goals[1]}</bdi> {names[1]}</p>
              <p className="mt-1 text-[13px] text-slate-300">{[0, 1, 2].map(r => { const g = (p: number) => (s.shots[2 * r + p]?.result === 'goal' ? 1 : 0); return `الجولة ${r + 1}: ${g(0)} - ${g(1)}`; }).join(' · ')}</p>
              {winner === null
                ? <p className="mt-3 font-display text-3xl text-amber-300">{TIE_TEXT}</p>
                : <p className="mt-3 font-display text-3xl sm:text-4xl" style={{ color: PLAYER_COLORS[winner] }}>🏆 الفائز: {names[winner]}</p>}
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
