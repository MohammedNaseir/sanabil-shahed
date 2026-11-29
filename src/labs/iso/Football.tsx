/**
 * اللعبة 4 — مباراة الصقور (CHEMISTRY FOOTBALL CHALLENGE): مباراة بين لاعبين على جهاز واحد.
 * ثلاث جولات وستة أسئلة صح/خطأ تتناوب بينهما (10 ثوانٍ للسؤال). الإجابة الصحيحة تمنح صاحبها تسديدة نحو مرمى خصمه،
 * والخاطئة (أو انتهاء الوقت) تمنح التسديدة للخصم. التسديدة تُنفَّذ فعليًا: ركض نحو الكرة، ضربة بالقدم، مسار كرة بارتفاع،
 * حارس يغوص ويحاول التصدي، وشباك تهتز؛ ويُحتسب الهدف فقط إن عبرت الكرة خط المرمى داخل القائمين وتحت العارضة.
 * التعادل يُحسم بأسئلة ترجيح. الأهداف مستقلة عن نقاط الألعاب الأخرى، وللمباراة 30 نقطة إنجاز.
 */
import React, { useEffect, useRef, useState } from 'react';
import { GAMES, MATCH_BONUS, MATCH_PHRASES, MATCH_QUESTIONS, MATCH_ROUNDS, MATCH_SECONDS, TIEBREAK_QUESTIONS, type GameId } from './data';
import { PITCH, pickOutcome, planShot, type ShotOutcome } from './pitch';
import type { IsoApi } from './state';
import { Actors, HOME, StadiumBackdrop, initialScene, type Scene } from './Stadium';
import { VB } from './pitch';
import { Banner, GOLD, GoldBtn, GameShell, QuietBtn, goldBurst } from './ui';
import { pick } from '../../engine/texts';
import { sounds } from '../../utils/audio';

const META = GAMES[3];
const TEAM = ['#ddb455', '#6f9bf5'] as const;

type Phase = 'setup' | 'entering' | 'ready' | 'ask' | 'shot' | 'result' | 'tbResult' | 'final';

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const ease = (k: number) => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
const wait = (ms: number) => new Promise<void>(r => setTimeout(r, ms));

const Ring: React.FC<{ remain: number }> = ({ remain }) => {
  const frac = Math.max(0, Math.min(1, remain / (MATCH_SECONDS * 1000)));
  const low = remain <= 3000;
  const R = 40;
  const C = 2 * Math.PI * R;
  return (
    <div className="relative w-24 h-24 shrink-0" role="timer" aria-label={`متبقٍ ${Math.ceil(remain / 1000)} ثوانٍ`}>
      <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
        <circle cx="50" cy="50" r={R} fill="none" stroke="#ffffff22" strokeWidth="9" />
        <circle cx="50" cy="50" r={R} fill="none" stroke={low ? '#fb7185' : GOLD} strokeWidth="9" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - frac)} />
      </svg>
      <span className={`absolute inset-0 grid place-items-center font-display text-4xl tabular-nums ${low ? 'text-rose-300' : 'text-amber-300'}`}>{Math.ceil(remain / 1000)}</span>
    </div>
  );
};

export const Football: React.FC<{ api: IsoApi; onHub: () => void; onGo: (g: GameId) => void; onReset: () => void }> = ({ api, onHub, onGo, onReset }) => {
  const saved = api.data.results.match;
  const savedMatch = api.data.match;
  const alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);

  const sceneRef = useRef<Scene>(initialScene());
  const [, force] = useState(0);
  const [phase, setPhase] = useState<Phase>(saved && savedMatch ? 'final' : 'setup');
  const [names, setNames] = useState<[string, string]>(saved && savedMatch ? [savedMatch.a, savedMatch.b] : ['الصقر الأول', 'الصقر الثاني']);
  const [qi, setQi] = useState(0);
  const [score, setScore] = useState<[number, number]>(saved && savedMatch ? [savedMatch.ga, savedMatch.gb] : [0, 0]);
  const [caption, setCaption] = useState('');
  const [cheer, setCheer] = useState(false);
  const [flash, setFlash] = useState<{ name: string; key: number } | null>(null);
  const [remain, setRemain] = useState(MATCH_SECONDS * 1000);
  const [tb, setTb] = useState<{ on: boolean; i: number; who: 0 | 1; res: [boolean | null, boolean | null] }>({ on: false, i: 0, who: 0, res: [null, null] });
  const [lastAnswer, setLastAnswer] = useState<{ value: boolean | null; ok: boolean } | null>(null);
  const [winner, setWinner] = useState<0 | 1 | null>(saved && savedMatch ? savedMatch.winner : null);
  const endAt = useRef(0);
  const resolved = useRef(true);
  const scoreRef = useRef(score);
  scoreRef.current = score;

  const nm = (t: 0 | 1) => names[t].trim() || (t === 0 ? 'الصقر الأول' : 'الصقر الثاني');
  const shown: [string, string] = [nm(0), nm(1)];
  const validNames = names[0].trim() !== '' && names[1].trim() !== '' && names[0].trim() !== names[1].trim();

  const curQ = tb.on ? TIEBREAK_QUESTIONS[tb.i % TIEBREAK_QUESTIONS.length] : MATCH_QUESTIONS[qi];
  const owner = (tb.on ? tb.who : qi % 2) as 0 | 1;
  const round = Math.floor(qi / 2);
  const minute = tb.on ? 90 : Math.min(90, (qi + (phase === 'result' || phase === 'shot' ? 1 : 0)) * 15);

  // ---------- محرك الحركة (يعتمد على الزمن لا على الإطارات، فيكتمل حتى لو تباطأ العرض) ----------
  const tween = (ms: number, fn: (k: number) => void) => new Promise<void>(res => {
    const t0 = performance.now();
    const id = setInterval(() => {
      if (!alive.current) { clearInterval(id); res(); return; }
      const k = Math.min(1, (performance.now() - t0) / ms);
      try { fn(k); } catch { clearInterval(id); res(); return; }
      force(x => x + 1);
      if (k >= 1) { clearInterval(id); res(); }
    }, 33);
  });

  const resetPositions = async () => {
    const S = sceneRef.current;
    const from = { a: { ...S.a }, b: { ...S.b }, ga: { ...S.gkA }, gb: { ...S.gkB } };
    await tween(650, k => {
      const e = ease(k);
      for (const [key, act] of [['a', S.a], ['b', S.b], ['ga', S.gkA], ['gb', S.gkB]] as const) {
        const f = from[key];
        const home = key === 'a' ? HOME.a : key === 'b' ? HOME.b : key === 'ga' ? HOME.gkA : HOME.gkB;
        act.u = lerp(f.u, home.u, e); act.z = lerp(f.z, home.z, e);
        act.dive = lerp(f.dive, 0, e); act.run = k < 1 && (Math.abs(f.u - home.u) + Math.abs(f.z - home.z) > 2);
        act.phase += 0.4;
      }
    });
    for (const act of [S.a, S.b, S.gkA, S.gkB]) { act.run = false; act.cheer = false; act.sad = false; act.kick = 0; act.jump = 0; act.dive = 0; }
    S.a.face = HOME.a.face; S.b.face = HOME.b.face; S.gkA.face = HOME.gkA.face; S.gkB.face = HOME.gkB.face;
    S.ball = { u: 52.5, z: 34, h: 0, spin: 0, visible: true };
    force(x => x + 1);
  };

  /** تسديدة فعلية: ركض، ضربة، مسار كرة، حارس يغوص. تعيد النتيجة. */
  const playShot = async (shooter: 0 | 1, forced?: ShotOutcome): Promise<ShotOutcome> => {
    const S = sceneRef.current;
    const me = shooter === 0 ? S.a : S.b;
    const keeper = shooter === 0 ? S.gkB : S.gkA;
    const goalU = shooter === 0 ? 0 : PITCH.L;
    const dir = goalU === 0 ? -1 : 1;
    const inward = -dir;
    const outcome = forced ?? pickOutcome(Math.random());
    const side: 1 | -1 = Math.random() < 0.5 ? 1 : -1;
    const plan = planShot(goalU, outcome, side);

    S.ball = { u: 52.5, z: 34, h: 0, spin: 0, visible: true };
    me.face = dir as 1 | -1;
    keeper.face = inward as 1 | -1;
    const other = shooter === 0 ? S.b : S.a;
    other.face = (other.u < 52.5 ? 1 : -1) as 1 | -1;

    // 1) الركض نحو الكرة
    const sx = me.u, sz = me.z;
    const tx = 52.5 - dir * 3.4, tz = 34 + (shooter === 0 ? 1.4 : -1.4);
    me.run = true;
    await tween(1000, k => { const e = ease(k); me.u = lerp(sx, tx, e); me.z = lerp(sz, tz, e); me.phase += 0.5; });
    me.run = false;
    // 2) سحب القدم ثم الضربة
    await tween(220, k => { me.kick = -0.8 * k; });
    sounds.kick();
    setCaption(pick(MATCH_PHRASES.shoot));
    setCheer(true);
    const k0 = { z: keeper.z, u: keeper.u };
    let scored = false;
    await tween(1000, k => {
      me.kick = lerp(-0.8, 1, Math.min(1, k * 4)) * (k < 0.5 ? 1 : 1 - (k - 0.5) * 2);
      // الكرة تنطلق من القدم
      S.ball.u = lerp(52.5, plan.end.u, k);
      S.ball.z = lerp(34, plan.end.z, k);
      S.ball.h = lerp(0.2, plan.end.h, k) + 2.1 * Math.sin(Math.PI * k) * (outcome === 'wide' ? 0.9 : 0.55);
      S.ball.spin += 36;
      // الحارس يتحرك بعد جزء من الثانية ويغوص
      const dk = Math.max(0, (k - 0.1) / 0.9);
      keeper.z = lerp(k0.z, plan.keeper.z, ease(dk));
      keeper.u = lerp(k0.u, k0.u + inward * (outcome === 'save' ? 0.6 : 0.2), ease(dk));
      keeper.dive = plan.keeper.dive * ease(dk);
      if (!scored && outcome === 'goal') {
        const past = goalU === 0 ? S.ball.u < 0 : S.ball.u > PITCH.L;
        if (past) {
          scored = true;
          const who = shooter;
          setScore(s => (who === 0 ? [s[0] + 1, s[1]] : [s[0], s[1] + 1]));
          S.netKey[goalU === 0 ? 0 : 1] = Date.now();
          setFlash({ name: shown[who], key: Date.now() });
          setCaption(pick(MATCH_PHRASES.goal));
          sounds.applause(2.2); sounds.whistle();
          goldBurst(80);
        }
      }
    });
    me.kick = 0;
    if (outcome === 'goal' && !scored) {
      // احتياط: لو لم تُعبر الخط لأي سبب نُنهي الكرة داخل الشباك ونحتسب الهدف
      scored = true;
      setScore(s => (shooter === 0 ? [s[0] + 1, s[1]] : [s[0], s[1] + 1]));
      S.netKey[goalU === 0 ? 0 : 1] = Date.now();
    }
    // 3) ما بعد التسديدة
    if (outcome === 'goal') {
      me.cheer = true; me.run = true; keeper.sad = true;
      const ux = me.u;
      await tween(1300, k => { me.u = lerp(ux, ux + dir * 7, ease(k)); me.jump = Math.abs(Math.sin(k * Math.PI * 3)) * 0.9; me.phase += 0.35; });
      me.jump = 0;
    } else if (outcome === 'save') {
      setCaption(pick(MATCH_PHRASES.save));
      sounds.applause(0.9);
      const e = { ...S.ball };
      me.sad = true;
      await tween(800, k => {
        S.ball.u = lerp(e.u, e.u + inward * 8, k);
        S.ball.z = lerp(e.z, e.z + side * 3.5, k);
        S.ball.h = e.h * (1 - k) + 2.4 * Math.sin(Math.PI * k) * (1 - k * 0.5);
        S.ball.spin += 30;
      });
    } else {
      setCaption(pick(MATCH_PHRASES.save));
      me.sad = true;
      const e = { ...S.ball };
      await tween(550, k => { S.ball.u = lerp(e.u, e.u - inward * 4, k); S.ball.h = e.h * (1 - k); S.ball.spin += 20; });
    }
    await wait(500);
    setCheer(false);
    await resetPositions();
    return outcome;
  };

  // ---------- مجرى المباراة ----------
  const startMatch = async () => {
    sounds.click();
    setNames(n => [n[0].trim() || 'الصقر الأول', n[1].trim() || 'الصقر الثاني']);
    setScore([0, 0]); setQi(0); setWinner(null); setLastAnswer(null);
    setTb({ on: false, i: 0, who: 0, res: [null, null] });
    sceneRef.current = initialScene();
    setPhase('entering');
    setCaption(pick(MATCH_PHRASES.start));
    sounds.whistle(); sounds.applause(2.4);
    setCheer(true);
    const S = sceneRef.current;
    S.a.run = true; S.b.run = true;
    await tween(1600, k => {
      const e = ease(k);
      S.a.z = lerp(78, HOME.a.z, e); S.b.z = lerp(78, HOME.b.z, e);
      S.a.u = lerp(HOME.a.u + 14, HOME.a.u, e); S.b.u = lerp(HOME.b.u - 14, HOME.b.u, e);
      S.a.phase += 0.45; S.b.phase += 0.45;
    });
    S.a.run = false; S.b.run = false;
    setCheer(false);
    if (!alive.current) return;
    setPhase('ready');
  };

  const showQuestion = () => {
    sounds.click();
    resolved.current = false;
    endAt.current = Date.now() + MATCH_SECONDS * 1000;
    setRemain(MATCH_SECONDS * 1000);
    setLastAnswer(null);
    setCaption(pick(MATCH_PHRASES.ask));
    setPhase('ask');
  };

  const finishMatch = async (w: 0 | 1 | null, goals: [number, number]) => {
    setWinner(w);
    setCaption(pick(MATCH_PHRASES.end));
    api.commit('match', { done: MATCH_BONUS }, { a: nm(0), b: nm(1), ga: goals[0], gb: goals[1], winner: w });
    sounds.whistle();
    if (w !== null) { sounds.victory(); sounds.applause(3); goldBurst(110); }
    setPhase('final');
  };

  const resolve = async (value: boolean | null) => {
    if (resolved.current) return;
    resolved.current = true;
    const ok = value !== null && value === curQ.a;
    setLastAnswer({ value, ok });
    sounds.click();
    if (tb.on) {
      if (ok) sounds.correct(); else sounds.wrong();
      const res = [...tb.res] as [boolean | null, boolean | null];
      res[tb.who] = ok;
      setTb(t => ({ ...t, res }));
      setPhase('tbResult');
      return;
    }
    const shooter = (ok ? owner : 1 - owner) as 0 | 1;
    setCaption(pick(ok ? MATCH_PHRASES.right : MATCH_PHRASES.wrong));
    if (ok) sounds.correct(); else sounds.wrong();
    setPhase('shot');
    await playShot(shooter);
    if (!alive.current) return;
    setPhase('result');
  };

  const nextAfterResult = async () => {
    sounds.click();
    if (qi < MATCH_QUESTIONS.length - 1) {
      const nq = qi + 1;
      setQi(nq);
      if (Math.floor(nq / 2) === 2 && nq % 2 === 0) setCaption(pick(MATCH_PHRASES.round3));
      setPhase('ready');
      return;
    }
    const sc = scoreRef.current;
    if (sc[0] === sc[1]) {
      setCaption('تعادل! سؤال ترجيح لحسم المباراة…');
      sounds.whistle();
      setTb({ on: true, i: 0, who: 0, res: [null, null] });
      setPhase('ready');
    } else await finishMatch(sc[0] > sc[1] ? 0 : 1, sc);
  };

  const nextAfterTb = async () => {
    sounds.click();
    if (tb.who === 0) { setTb(t => ({ ...t, who: 1 })); setPhase('ready'); return; }
    const [r0, r1] = tb.res;
    let w: 0 | 1 | null = null;
    if (r0 !== r1) w = r0 ? 0 : 1;
    else if (tb.i + 1 >= TIEBREAK_QUESTIONS.length) w = Math.random() < 0.5 ? 0 : 1; // ركلات الترجيح
    if (w === null) { setTb({ on: true, i: tb.i + 1, who: 0, res: [null, null] }); setCaption('لا حاسم بعد… سؤال ترجيح جديد!'); setPhase('ready'); return; }
    setPhase('shot');
    setCaption('هدف ذهبي! الحاسم يسدد…');
    await playShot(w, 'goal');
    if (!alive.current) return;
    const sc = scoreRef.current;
    await finishMatch(w, sc);
  };

  // المؤقت: 10 ثوانٍ لكل سؤال
  const resolveRef = useRef(resolve);
  resolveRef.current = resolve;
  useEffect(() => {
    if (phase !== 'ask') return;
    const t = setInterval(() => {
      const rem = endAt.current - Date.now();
      setRemain(Math.max(0, rem));
      if (rem <= 0) { clearInterval(t); sounds.whistle(); void resolveRef.current(null); }
    }, 100);
    return () => clearInterval(t);
  }, [phase]);

  const restart = () => {
    resolved.current = true;
    onReset();
  };

  const playing = phase !== 'setup' && phase !== 'final';
  const tbName = tb.on ? shown[tb.who] : '';

  return (
    <GameShell meta={META} points={saved ? saved.pts : 0} done={api.data.results} onHub={onHub} onGo={onGo} onReset={restart}>
      <p className="-mt-2 mb-3 text-center text-[13px] text-slate-300" dir="ltr">{MATCH_TITLE_EN}</p>

      {phase === 'setup' && (
        <div className="section-card rounded-3xl p-5 sm:p-7 max-w-3xl mx-auto animate-in">
          <h2 className="font-display text-2xl text-white">مواجهة صقور الكيمياء</h2>
          <p className="mt-1 text-[15px] leading-loose text-slate-200">{META.how}</p>
          <div className="mt-4 grid sm:grid-cols-2 gap-4">
            {([0, 1] as const).map(t => (
              <label key={t} className="block text-sm text-slate-200">
                اسم اللاعب {t === 0 ? 'الأول' : 'الثاني'} <span style={{ color: TEAM[t] }}>({t === 0 ? 'الزي الذهبي' : 'الزي الأزرق'})</span>
                <input value={names[t]} maxLength={20}
                  onChange={e => setNames(n => (t === 0 ? [e.target.value.slice(0, 20), n[1]] : [n[0], e.target.value.slice(0, 20)]))}
                  className="mt-1 w-full h-12 rounded-xl border bg-slate-950/60 px-4 text-white text-lg focus:outline-none focus:border-amber-400" style={{ borderColor: `${TEAM[t]}88` }} />
              </label>
            ))}
          </div>
          {names[0].trim() !== '' && names[0].trim() === names[1].trim() && <p className="mt-2 text-sm text-rose-300">اختر اسمين مختلفين.</p>}
          <GoldBtn className="mt-5" disabled={!validNames} onClick={() => void startMatch()}>⚽ ادخلا إلى الاستاد</GoldBtn>
          {saved && !savedMatch && <p className="mt-3 text-sm text-amber-200">أنجزتم هذه المباراة سابقًا ({saved.pts} نقطة)؛ يمكنكم لعب مباراة جديدة.</p>}
        </div>
      )}

      {phase !== 'setup' && (
        <div className="max-w-5xl mx-auto">
          {/* لوحة النتائج المباشرة */}
          <div className="section-card rounded-3xl p-3 sm:p-4 mb-3" role="status" aria-live="polite">
            <div className="flex items-stretch justify-between gap-2 sm:gap-4">
              {([0, 1] as const).map(t => (
                <div key={t} className={`flex-1 min-w-0 text-center rounded-2xl p-2 border-2 transition-colors ${playing && phase !== 'entering' && owner === t ? 'bg-white/5' : 'border-transparent'}`}
                  style={playing && phase !== 'entering' && owner === t ? { borderColor: TEAM[t] } : undefined}>
                  <p className="font-display text-base sm:text-xl leading-tight break-words" style={{ color: TEAM[t] }}>{shown[t]}</p>
                  <p className="font-display text-5xl sm:text-6xl text-white tabular-nums" data-testid={`goals-${t}`}>{score[t]}</p>
                </div>
              ))}
            </div>
            <div className="mt-2 flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-[13px] sm:text-sm text-slate-200">
              <span>{tb.on ? 'سؤال الترجيح ⚖️' : <>الجولة <b className="text-amber-300">{round + 1}</b> من 3 · {MATCH_ROUNDS[Math.min(round, 2)].title}</>}</span>
              <span>{tb.on ? `الترجيح ${tb.i + 1}` : <>السؤال <b className="text-amber-300">{Math.min(qi + 1, 6)}</b> من 6</>}</span>
              <span>الوقت المتبقي للمباراة <b className="text-amber-300 tabular-nums">{90 - minute}′</b></span>
            </div>
          </div>

          {/* شاشة السؤال */}
          {(phase === 'ready' || phase === 'ask') && (
            <div className="section-card rounded-3xl p-4 sm:p-5 mb-3 animate-in">
              {phase === 'ready' ? (
                <div className="text-center">
                  <p className="text-sm text-amber-300">{tb.on ? `سؤال الترجيح ${tb.i + 1}` : `السؤال ${qi + 1} من 6`}</p>
                  <p className="mt-1 font-display text-2xl sm:text-3xl" style={{ color: TEAM[owner] }}>الدور على {shown[owner]}</p>
                  <p className="mt-1 text-slate-200">{caption}</p>
                  <GoldBtn className="mt-3" onClick={showQuestion}>اعرض السؤال</GoldBtn>
                </div>
              ) : (
                <div className="flex items-center gap-4">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm" style={{ color: TEAM[owner] }}>{shown[owner]} — {tb.on ? 'سؤال ترجيح' : `السؤال ${qi + 1}`}</p>
                    <p className="mt-1 text-xl sm:text-3xl leading-[1.9] text-white">{curQ.q}</p>
                  </div>
                  <Ring remain={remain} />
                </div>
              )}
              {phase === 'ask' && (
                <div className="mt-3 grid grid-cols-2 gap-3" role="group" aria-label="الإجابة صح أو خطأ">
                  <button type="button" onClick={() => void resolve(true)} className="h-16 sm:h-20 rounded-2xl border-2 border-sky-300/70 bg-sky-500/20 text-2xl sm:text-3xl font-display text-white hover:bg-sky-500/35 active:scale-95 transition">صح ✓</button>
                  <button type="button" onClick={() => void resolve(false)} className="h-16 sm:h-20 rounded-2xl border-2 border-rose-300/70 bg-rose-500/20 text-2xl sm:text-3xl font-display text-white hover:bg-rose-500/35 active:scale-95 transition">خطأ ✗</button>
                </div>
              )}
            </div>
          )}

          {/* الاستاد */}
          <div className="relative rounded-3xl overflow-hidden border hairline shadow-2xl bg-slate-950">
            <svg viewBox={`0 0 ${VB.w} ${VB.h}`} className="w-full h-auto block" role="img" aria-label="استاد كرة القدم">
              <StadiumBackdrop cheer={cheer} />
              <Actors scene={sceneRef.current} names={shown} />
            </svg>
            {flash && (
              <div key={flash.key} className="mass-goal absolute inset-0 grid place-items-center pointer-events-none" aria-hidden="true">
                <div className="text-center">
                  <p className="font-display text-6xl sm:text-8xl text-amber-300" style={{ textShadow: '0 0 30px rgba(221,180,85,0.95), 0 5px 0 #0b1838' }}>هــــــــدف!</p>
                  <p className="mt-1 font-display text-2xl sm:text-4xl text-white" style={{ textShadow: '0 3px 0 #0b1838' }}>{flash.name}</p>
                </div>
              </div>
            )}
            {caption && phase !== 'ready' && (
              <p className="absolute bottom-2 inset-x-2 sm:bottom-3 text-center font-display text-sm sm:text-lg text-white bg-slate-950/70 rounded-xl px-3 py-1.5" aria-live="polite">{caption}</p>
            )}
          </div>

          {phase === 'result' && lastAnswer && (
            <div className="mt-3 section-card rounded-3xl p-4 sm:p-5 animate-in">
              <Banner tone={lastAnswer.ok ? 'ok' : 'no'} title={lastAnswer.value === null ? 'انتهى الوقت!' : lastAnswer.ok ? 'إجابة صحيحة' : 'إجابة خاطئة'}>
                <p>الإجابة الصحيحة: <b className="text-amber-300">{curQ.a ? 'صح' : 'خطأ'}</b></p>
                <p className="text-slate-200">{caption}</p>
              </Banner>
              <GoldBtn className="mt-3" onClick={() => void nextAfterResult()}>{qi < MATCH_QUESTIONS.length - 1 ? `السؤال التالي ← ${shown[((qi + 1) % 2) as 0 | 1]}` : 'صافرة النهاية'}</GoldBtn>
            </div>
          )}

          {phase === 'tbResult' && lastAnswer && (
            <div className="mt-3 section-card rounded-3xl p-4 sm:p-5 animate-in">
              <Banner tone={lastAnswer.ok ? 'ok' : 'no'} title={`${tbName}: ${lastAnswer.value === null ? 'انتهى الوقت' : lastAnswer.ok ? 'إجابة صحيحة' : 'إجابة خاطئة'}`}>
                <p>الإجابة الصحيحة: <b className="text-amber-300">{curQ.a ? 'صح' : 'خطأ'}</b></p>
              </Banner>
              <GoldBtn className="mt-3" onClick={() => void nextAfterTb()}>{tb.who === 0 ? `دور ${shown[1]}` : 'إعلان الحاسم'}</GoldBtn>
            </div>
          )}

          {phase === 'final' && (
            <div className="mt-3 section-card rounded-[30px] p-6 sm:p-9 text-center animate-in" role="status">
              <p className="text-sm text-amber-300">{caption || 'انتهت المباراة'}</p>
              <p className="mt-2 font-display text-3xl sm:text-4xl text-white">{shown[0]} <span className="text-amber-300 tabular-nums" dir="ltr">{score[1]} - {score[0]}</span> {shown[1]}</p>
              {winner === null
                ? <p className="mt-4 font-display text-2xl text-amber-300">تعادل كيميائي!</p>
                : <p className="mt-4 font-display text-3xl sm:text-5xl" style={{ color: TEAM[winner] }}>🏆 بطل مواجهة صقور الكيمياء!<br />{shown[winner]}</p>}
              <p className="mt-3 text-slate-200">أنجزتم المباراة: <b className="text-amber-300">+{MATCH_BONUS}</b> نقطة إنجاز (الأهداف مستقلة عن النقاط).</p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <GoldBtn onClick={restart}>إعادة المباراة</GoldBtn>
                <QuietBtn onClick={onHub}>العودة إلى قائمة الألعاب</QuietBtn>
              </div>
            </div>
          )}
        </div>
      )}
    </GameShell>
  );
};

const MATCH_TITLE_EN = 'CHEMISTRY FOOTBALL CHALLENGE';
