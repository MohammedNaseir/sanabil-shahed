/**
 * مباراة الصقور بالكرة — تحدّي الأولاد: طالبان يتناوبان على ست مسائل (3 جولات × سؤالان)، بلا مؤقت.
 * ملعب كامل بمرميين وحارسين وحكم وجمهورين (Stadium.tsx). الإجابة الصحيحة تمنح صاحبها تسديدة يصوّبها بنفسه:
 * يتقدّم بالكرة من المنتصف نحو مرمى المنافس ثم يسدّد، والخاطئة لا تمنحه فرصة. لا تتحرك لوحة النتائج
 * إلا بعد أن تعبر الكرة خط المرمى بكاملها داخل القائمين وتحت العارضة (shootout.ts).
 */
import React, { useEffect, useRef, useState } from 'react';
import { MATCH_CALCS, MOLE_GAMES, PLAYER_COLORS, TIE_TEXT } from './data';
import { MOLE_GAME_TASKS } from '../../content/moleTasks';
import { useSaved, type MoleApi } from './state';
import { Banner, CalcCard, DuelBoard, GoldBtn, MoleShell, NameFields, QuietBtn, ReplayBtn, goldBurst, type NavProps } from './ui';
import { BALL_R, LINE_T, SHOT_TEXT, SPOT_D, ballAt, clampAim, isFullyIn, makeShot, type Aim, type Shot } from './shootout';
import { AimPad, unprojectAtLine } from './PenaltyScene';
import { Stadium, WIDE, goalCam, goalToWorld, lerpCam, type Actor, type Cam, type KeeperPose } from './Stadium';
import { sounds } from '../../utils/audio';

const META = MOLE_GAMES[3];
const N = MATCH_CALCS.length;
const DEFAULT_NAMES: [string, string] = ['الصقر الأول', 'الصقر الثاني'];
export const TEAMS: [string, string] = ['صقور الكيمياء', 'فرسان المول'];
const DRIBBLE_MS = 1800;
const WINDUP_MS = 420;
const FLY_MS = 1500;
const HOLD_MS = 1100;
const TOTAL_MS = DRIBBLE_MS + WINDUP_MS + FLY_MS + HOLD_MS;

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

const ease = (k: number) => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
const clamp01 = (k: number) => Math.max(0, Math.min(1, k));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/** أماكن اللاعبَين في المنتصف قبل التسديد: صاحب الدور خلف الكرة. */
function restPlayers(owner: 0 | 1): [Actor, Actor] {
  const still = { run: 0, moving: false, kick: 0, celebrate: false };
  return [
    { X: owner === 0 ? -2.6 : -10, Z: owner === 0 ? 0.6 : -4, dir: 1, ...still },
    { X: owner === 1 ? 2.6 : 10, Z: owner === 1 ? 0.6 : -4, dir: -1, ...still },
  ];
}

/** صورة المشهد في لحظة ما من التسديدة (el بالمللي ثانية منذ بدايتها، أو null بعد استقرارها). */
function shotFrame(owner: 0 | 1, shot: Shot, el: number | null, counted: boolean) {
  const side: 0 | 1 = owner === 0 ? 1 : 0;
  const dir: 1 | -1 = owner === 0 ? 1 : -1;
  const t = el === null ? 1 : clamp01((el - DRIBBLE_MS - WINDUP_MS) / FLY_MS);
  const dr = el === null ? 1 : ease(clamp01(el / DRIBBLE_MS));
  const wu = el === null ? 1 : clamp01((el - DRIBBLE_MS) / WINDUP_MS);
  const spot = goalToWorld(side, { x: 0, y: BALL_R, d: SPOT_D });
  const rest = restPlayers(owner);
  const moving = el !== null && el < DRIBBLE_MS + WINDUP_MS;
  const run = (el ?? 0) / 75;

  let ball: { X: number; Y: number; Z: number; spin: number };
  if (el !== null && el < DRIBBLE_MS + WINDUP_MS) {
    ball = { X: lerp(0, spot.X, dr), Y: 0.55, Z: Math.sin(dr * Math.PI * 2) * 0.9 * (1 - dr), spin: dr * 1400 * dir };
  } else {
    const b = goalToWorld(side, ballAt(shot, t));
    ball = { X: b.X, Y: Math.max(0.55, b.Y), Z: b.Z, spin: 1400 * dir + t * 900 };
  }
  const shooterX = wu > 0 ? lerp(spot.X - dir * 2.4, spot.X - dir * 1.1, wu) : lerp(rest[owner].X, spot.X - dir * 2.4, dr);
  const kick = el === null ? 0 : wu < 1 ? -0.4 * wu : Math.max(0, 1 - t * 2.5);
  const shooter: Actor = { X: shooterX, Z: lerp(rest[owner].Z, -0.8, dr), dir, run, moving, kick, celebrate: counted && shot.result === 'goal' };
  const other = (1 - owner) as 0 | 1;
  const chaser: Actor = { ...rest[other], X: lerp(rest[other].X, rest[other].X + dir * 9, dr), Z: lerp(rest[other].Z, -9, dr), dir, run: run * 0.9, moving: el !== null && el < DRIBBLE_MS };
  const players: [Actor, Actor] = owner === 0 ? [shooter, chaser] : [chaser, shooter];

  const dive = clamp01((t / LINE_T - 0.15) / 0.85) * (el === null || el >= DRIBBLE_MS + WINDUP_MS ? 1 : 0);
  const keepers: [KeeperPose, KeeperPose] = [
    { keeper: side === 0 ? shot.keeper : { x: 0, y: 1 }, dive: side === 0 ? dive : 0 },
    { keeper: side === 1 ? shot.keeper : { x: 0, y: 1 }, dive: side === 1 ? dive : 0 },
  ];
  const cam: Cam = lerpCam(WIDE, goalCam(side), el === null ? 1 : ease(clamp01(el / (DRIBBLE_MS + WINDUP_MS))));
  return { players, ball, keepers, cam, t, side };
}

export const Match: React.FC<NavProps & { api: MoleApi; onReset: () => void }> = ({ api, onHub, onExit, onReset }) => {
  const [s, setS] = useSaved<Save>(api, 'match', () => fresh(),
    v => ['setup', 'play', 'final'].includes(v.phase) && v.qi >= 0 && v.qi < N && v.picks.length === N && v.shots.length === N && v.names.length === 2);
  const [aim, setAim] = useState<Aim>({ x: 3, y: 1.8 });
  /** el = زمن التسديدة الجارية بالمللي ثانية (null: لا حركة). */
  const [el, setEl] = useState<number | null>(null);
  const [shake, setShake] = useState<[number, number]>([0, 0]);
  const [counted, setCounted] = useState(false);
  const [chantKey, setChantKey] = useState(0);
  const [whistle, setWhistle] = useState<{ text: string; cheer: boolean } | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const wTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const stop = () => { if (timer.current) clearInterval(timer.current); timer.current = null; };
  useEffect(() => () => { stop(); if (wTimer.current) clearTimeout(wTimer.current); }, []);

  const owner = (s.qi % 2) as 0 | 1;
  const picks = s.picks[s.qi];
  const shot = s.shots[s.qi];
  const anim = el !== null;
  const answeredOk = picks !== null && MATCH_CALCS[s.qi].parts.every((p, i) => picks[i] === p.a);
  const aiming = s.phase === 'play' && answeredOk && !shot;
  const settled = picks !== null && !anim && (!answeredOk || shot !== null);
  const names: [string, string] = [s.names[0].trim() || DEFAULT_NAMES[0], s.names[1].trim() || DEFAULT_NAMES[1]];

  // الأهداف = التسديدات التي دخلت فعلاً؛ تسديدة قيد الحركة لا تُحسب قبل عبورها الخط
  const goals: [number, number] = [0, 0];
  s.shots.forEach((sh, i) => { if (sh?.result === 'goal' && !(anim && i === s.qi && !counted)) goals[i % 2]++; });
  const correct: [number, number] = [0, 0];
  s.picks.forEach((p, i) => { if (p && MATCH_CALCS[i].parts.every((q, k) => p[k] === q.a)) correct[i % 2]++; });
  const winner = goals[0] === goals[1] ? null : goals[0] > goals[1] ? 0 : 1;

  const validNames = s.names[0].trim() !== '' && s.names[1].trim() !== '' && s.names[0].trim() !== s.names[1].trim();

  const blow = (text: string, ms: number, cheer: boolean) => {
    sounds.whistle();
    setWhistle({ text, cheer });
    if (cheer) setChantKey(k => k + 1);
    if (wTimer.current) clearTimeout(wTimer.current);
    wTimer.current = setTimeout(() => setWhistle(null), ms);
  };

  const shoot = () => {
    if (!aiming || anim) return;
    const made = makeShot(aim, Math.random());
    const side: 0 | 1 = owner === 0 ? 1 : 0;
    setCounted(false);
    setEl(0);
    setS(v => ({ ...v, shots: v.shots.map((x, i) => (i === v.qi ? made : x)) }));
    sceneRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    const t0 = performance.now();
    let kicked = false, scored = false;
    stop();
    timer.current = setInterval(() => {
      const e = performance.now() - t0;
      const t = clamp01((e - DRIBBLE_MS - WINDUP_MS) / FLY_MS);
      if (e >= DRIBBLE_MS + WINDUP_MS && !kicked) { kicked = true; sounds.kick(); }
      if (!scored && made.result === 'goal' && isFullyIn(ballAt(made, t))) {
        scored = true;
        setCounted(true);
        setShake(sh => (side === 0 ? [sh[0] + 1, sh[1]] : [sh[0], sh[1] + 1]));
        setChantKey(k => k + 1);
        sounds.applause(2.4);
        goldBurst(80);
      }
      if (e >= DRIBBLE_MS + WINDUP_MS + FLY_MS && made.result !== 'goal' && t >= 1 && !scored) { scored = true; sounds.wrong(); }
      if (e >= TOTAL_MS) { stop(); setEl(null); return; }
      setEl(e);
    }, 30);
  };

  const submit = (p: number[], ok: boolean) => {
    if (ok) sounds.correct(); else sounds.wrong();
    setAim({ x: 3, y: 1.8 });
    setS(v => ({ ...v, picks: v.picks.map((x, i) => (i === v.qi ? p : x)) }));
  };

  const next = () => {
    setCounted(false);
    if (s.qi < N - 1) { setS(v => ({ ...v, qi: v.qi + 1 })); return; }
    api.award('match', 'done', MOLE_GAME_TASKS.match.max);
    setS(v => ({ ...v, phase: 'final' }));
    blow('صافرة النهاية!', 3200, true);
    sounds.victory();
    if (goals[0] !== goals[1]) goldBurst(100);
  };

  const start = () => {
    setS(v => ({ ...v, phase: 'play' }));
    blow('صافرة البداية!', 2600, true);
  };

  // صورة المشهد الحالية
  let frame: { players: [Actor, Actor]; ball: { X: number; Y: number; Z: number; spin: number }; keepers: [KeeperPose, KeeperPose]; cam: Cam };
  if (s.phase === 'play' && shot && picks !== null) {
    frame = shotFrame(owner, shot, el, counted || (!anim && shot.result === 'goal'));
  } else {
    const ps = restPlayers(owner);
    if (s.phase === 'final' && winner !== null) ps[winner] = { ...ps[winner], celebrate: true };
    frame = { players: ps, ball: { X: 0, Y: 0.55, Z: 0, spin: 0 }, keepers: [{ keeper: { x: 0, y: 1 }, dive: 0 }, { keeper: { x: 0, y: 1 }, dive: 0 }], cam: WIDE };
  }
  const cheer: 0 | 1 | 'both' | null = whistle?.cheer ? 'both' : counted && shot?.result === 'goal' ? owner : s.phase === 'final' && winner !== null ? winner : null;
  const shownWhistle = whistle?.text ?? (s.phase === 'final' ? 'انتهت المباراة' : null);
  const keeperColor = owner === 0 ? '#c43a4d' : '#e07b2a';

  return (
    <MoleShell meta={META} points={api.pointsOf('match')} onHub={onHub} onExit={onExit} onReset={onReset}>
      <div className="max-w-5xl mx-auto">
        {s.phase !== 'setup' && (
          <DuelBoard names={names} values={goals} unit="أهداف" colors={PLAYER_COLORS} turn={s.phase === 'play' ? owner : null}
            notes={[`${TEAMS[0]} · إجابات صحيحة ${correct[0]}`, `${TEAMS[1]} · إجابات صحيحة ${correct[1]}`]}
            round={s.phase === 'play' ? Math.floor(s.qi / 2) + 1 : undefined} question={s.qi + 1} />
        )}

        <div ref={sceneRef} className="relative rounded-3xl overflow-hidden border hairline shadow-2xl bg-slate-950">
          <Stadium cam={frame.cam} teams={TEAMS} names={names} score={goals} players={frame.players} keepers={frame.keepers} ball={frame.ball}
            shake={shake} cheer={cheer} chantKey={chantKey} whistle={shownWhistle}
            label={`ملعب مباراة الصقور: ${TEAMS[0]} ${goals[0]} – ${goals[1]} ${TEAMS[1]}`} />
          {anim && counted && (
            <div className="mass-goal absolute inset-0 grid place-items-center pointer-events-none" aria-hidden="true">
              <p className="font-display text-6xl sm:text-8xl text-amber-300" style={{ textShadow: '0 0 30px rgba(221,180,85,0.95), 0 5px 0 #0b1838' }}>هــــــــدف!</p>
            </div>
          )}
        </div>

        {s.phase === 'setup' && (
          <div className="section-card rounded-3xl p-5 sm:p-7 mt-4 animate-in">
            <h2 className="font-display text-2xl text-white">كيف تلعبان؟</h2>
            <p className="mt-1 mb-4 text-[15px] leading-loose text-slate-200">{META.how}</p>
            <NameFields names={s.names} labels={[`اسم الطالب الأول (${TEAMS[0]} – الزي الذهبي)`, `اسم الطالب الثاني (${TEAMS[1]} – الزي الأزرق)`]} colors={PLAYER_COLORS} onChange={n => setS(v => ({ ...v, names: n }))} />
            {s.names[0].trim() !== '' && s.names[0].trim() === s.names[1].trim() && <p className="mt-2 text-sm text-rose-300">اختر اسمين مختلفين.</p>}
            <GoldBtn className="mt-5" disabled={!validNames} onClick={start}>⚽ ابدأ المباراة</GoldBtn>
          </div>
        )}

        {s.phase === 'play' && !anim && (
          <div className="mt-3">
            <CalcCard key={s.qi} calc={MATCH_CALCS[s.qi]} picked={picks} onSubmit={submit}
              heading={<>دور <b style={{ color: PLAYER_COLORS[owner] }}>{names[owner]}</b> ({TEAMS[owner]}) — أجب عن المطلوب</>} />
          </div>
        )}

        {aiming && !anim && (
          <div className="mt-3 section-card rounded-3xl p-4 sm:p-5 text-center animate-in">
            <p className="font-display text-xl text-white">فرصة التسديد لك يا {names[owner]}!</p>
            <p className="text-[14px] text-slate-300">المس المكان الذي تريده في عدسة التصويب، أو اختر من الأزرار، ثم سدّد.</p>
            <div className="mt-3 grid md:grid-cols-[minmax(0,1fr)_minmax(0,300px)] gap-3 items-center">
              <div className="rounded-2xl overflow-hidden border border-amber-400/40">
                <AimPad aim={aim} keeperColor={keeperColor} onAim={(x, y) => setAim(clampAim(unprojectAtLine(x, y)))} />
              </div>
              <div>
                <div className="grid grid-cols-3 gap-2" dir="ltr" role="group" aria-label="اتجاه التصويب">
                  {TARGETS.map(t => (
                    <button key={t.label} type="button" dir="rtl" aria-pressed={aim.x === t.aim.x && aim.y === t.aim.y} onClick={() => setAim(t.aim)}
                      className={`h-11 rounded-xl border text-sm text-white ${aim.x === t.aim.x && aim.y === t.aim.y ? 'border-amber-400 bg-amber-400/20' : 'border-white/20 hover:border-amber-400/60'}`}>{t.label}</button>
                  ))}
                </div>
                <GoldBtn className="mt-3 h-14 px-10 text-lg w-full" onClick={shoot}>⚽ سدّد الكرة</GoldBtn>
              </div>
            </div>
          </div>
        )}

        {s.phase === 'play' && settled && (
          <div className="mt-3 section-card rounded-3xl p-4 sm:p-5 animate-in">
            <Banner tone={shot?.result === 'goal' ? 'ok' : 'no'} title={shot ? SHOT_TEXT[shot.result] : 'لا تسديدة: الإجابة غير صحيحة فلم تُتح فرصة التسجيل.'} />
            <GoldBtn className="mt-3" onClick={next}>{s.qi < N - 1 ? `السؤال التالي ← ${names[((s.qi + 1) % 2) as 0 | 1]}` : 'صافرة النهاية'}</GoldBtn>
          </div>
        )}

        {s.phase === 'play' && (
          <p className="mt-2 text-center text-[13px] text-slate-400">نتيجة الجولات (أهداف): {[0, 1, 2].map(r => `ج${r + 1}: ${[2 * r, 2 * r + 1].filter(i => i <= s.qi && s.shots[i]?.result === 'goal' && !(anim && i === s.qi && !counted)).length}`).join(' · ')}</p>
        )}

        {s.phase === 'final' && (
          <div className="mt-3 section-card rounded-[30px] p-6 sm:p-8 text-center animate-in" role="status">
            <p className="text-sm text-amber-300">انتهت المباراة</p>
            <p className="mt-2 font-display text-2xl sm:text-4xl text-white">{names[0]} <bdi className="text-amber-300 tabular-nums">{goals[0]}</bdi> — <bdi className="text-amber-300 tabular-nums">{goals[1]}</bdi> {names[1]}</p>
            <p className="mt-1 text-[13px] text-slate-300">{[0, 1, 2].map(r => { const g = (p: number) => (s.shots[2 * r + p]?.result === 'goal' ? 1 : 0); return `الجولة ${r + 1}: ${g(0)} - ${g(1)}`; }).join(' · ')}</p>
            {winner === null
              ? <p className="mt-3 font-display text-3xl text-amber-300">{TIE_TEXT}</p>
              : <p className="mt-3 font-display text-3xl sm:text-4xl" style={{ color: PLAYER_COLORS[winner] }}>🏆 الفائز: {names[winner]} ({TEAMS[winner]})</p>}
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <ReplayBtn onClick={onReset} />
              <QuietBtn onClick={onHub}>قائمة ألعاب المختبر</QuietBtn>
            </div>
          </div>
        )}
      </div>
    </MoleShell>
  );
};
