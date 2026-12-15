/**
 * اللعبة 5 — خبيرة المختبر | تحدّي إطلالة الصقورات: طالبتان تتنافسان على ستة أسئلة بالتناوب (ثلاثة لكل واحدة)،
 * 15 ثانية للسؤال، بلا أي مؤثرات صوتية. الإجابة الصحيحة تمنح نقطة وتفتح لصاحبتها مرحلة التنسيق المرتبطة برقم سؤالها
 * (الأولى: الإطلالة الأساسية، الثانية: اللمسات الشخصية، الثالثة: خبيرة المختبر). الخاطئة أو انتهاء الوقت: لا نقطة ولا مرحلة.
 * الفوز بعدد الإجابات الصحيحة فقط؛ الملابس لا تؤثر في النتيجة. التعادل: «تعادل الصقورات!».
 * LooksGame هو محرك اللعبة (يستخدمه أيضًا مختبر المول بأسئلته)، و Looks غلافه في مختبر النظائر.
 */
import React, { useEffect, useRef, useState } from 'react';
import { Check, Lock } from 'lucide-react';
import { GAMES, type GameId } from './data';
import {
  BASE_LOOK, CATALOG, LOOKS_PHRASES, LOOKS_QUESTIONS, LOOKS_SECONDS, Q6_BOLD, STAGES,
  type CatKey, type Look, type LooksOption, type Nuc,
} from './looksData';
import { Avatar, CROPS } from './Avatar';
import type { IsoApi, LooksSave } from './state';
import { Banner, GOLD, GoldBtn, GameShell, QuietBtn, goldBurst } from './ui';
import { sounds } from '../../utils/audio';

const META = GAMES[4];
const LETTERS = ['أ', 'ب', 'ج', 'د'];
const TEAM = ['#ddb455', '#6f9bf5'] as const;
type Phase = 'setup' | 'ready' | 'ask' | 'feedback' | 'dress' | 'final';
type Unl = [boolean, boolean, boolean];

/** الرمز النووي بصورة علمية: العدد الكتلي أعلى يسار الرمز والعدد الذري أسفله مباشرة. */
const NucView: React.FC<{ n: Nuc }> = ({ n }) => (
  <span className="inline-flex items-center align-middle mx-1" dir="ltr" aria-label={`العدد الكتلي ${n.A} والعدد الذري ${n.Z} للعنصر ${n.sym}`}>
    <span className="inline-flex flex-col items-end leading-[1.05] text-[0.62em] font-bold mr-[1px]"><span>{n.A}</span><span>{n.Z}</span></span>
    <span className="font-display text-[1.15em]">{n.sym}</span>
  </span>
);

const OptionView: React.FC<{ opt: LooksOption }> = ({ opt }) => {
  if ('pair' in opt) return <span className="inline-flex items-center flex-wrap gap-1"><NucView n={opt.pair[0]} /> <span>{opt.joiner}</span> <NucView n={opt.pair[1]} /></span>;
  return <span>{opt.text}</span>;
};

const QuestionText: React.FC<{ q: string }> = ({ q }) => {
  const i = q.indexOf(Q6_BOLD);
  if (i < 0) return <>{q}</>;
  return <>{q.slice(0, i)}<b className="text-amber-300">{q.slice(i, i + Q6_BOLD.length)}</b>{q.slice(i + Q6_BOLD.length)}</>;
};

const Ring: React.FC<{ remain: number; total: number }> = ({ remain, total }) => {
  const frac = Math.max(0, Math.min(1, remain / total));
  const low = remain <= 5000;
  const R = 40;
  const C = 2 * Math.PI * R;
  return (
    <div className={`relative w-24 h-24 shrink-0 ${low ? 'animate-pulse' : ''}`} role="timer" aria-label={`متبقٍ ${Math.ceil(remain / 1000)} ثانية`}>
      <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
        <circle cx="50" cy="50" r={R} fill="none" stroke="#ffffff22" strokeWidth="9" />
        <circle cx="50" cy="50" r={R} fill="none" stroke={low ? '#fb7185' : GOLD} strokeWidth="9" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - frac)} />
      </svg>
      <span className={`absolute inset-0 grid place-items-center font-display text-4xl tabular-nums ${low ? 'text-rose-300' : 'text-amber-300'}`}>{Math.ceil(remain / 1000)}</span>
    </div>
  );
};

/** معاينة خيار واحد: الشخصية نفسها مقصوصة على الجزء المعني، فتطابق الصورةُ النتيجةَ. */
const Swatch: React.FC<{ cat: CatKey; i: number; look: Look; unlocked: Unl; girl: 0 | 1; selected: boolean; locked: boolean; onPick: () => void }> = ({ cat, i, look, unlocked, girl, selected, locked, onPick }) => {
  const label = i < 0 ? 'بدون' : CATALOG[cat].opts[i].n;
  return (
    <button type="button" onClick={onPick} disabled={locked} aria-pressed={selected} aria-label={`${CATALOG[cat].label}: ${label}`}
      className={`rounded-2xl border-2 p-1.5 text-center transition-colors disabled:opacity-60 ${selected ? 'border-amber-400 bg-amber-400/15' : 'border-white/15 bg-slate-950/40 hover:border-amber-400/60'}`}>
      <div className="w-full aspect-square rounded-xl bg-gradient-to-b from-slate-800/70 to-slate-900/70 grid place-items-center overflow-hidden">
        {i < 0
          ? <svg viewBox="0 0 40 40" className="w-10 h-10" aria-hidden="true"><circle cx="20" cy="20" r="13" fill="none" stroke="#9fb2e3" strokeWidth="3" /><path d="M11 29 L29 11" stroke="#9fb2e3" strokeWidth="3" /></svg>
          : <Avatar look={{ ...look, [cat]: i }} unlocked={unlocked} girl={girl} viewBox={CROPS[cat]} className="w-full h-full" label={label} />}
      </div>
      <p className="mt-1 text-[12px] leading-tight text-slate-100">{label}{selected ? ' ✓' : ''}</p>
    </button>
  );
};

export interface LooksQView { q: React.ReactNode; options: React.ReactNode[]; a: number; answer?: React.ReactNode }
type Answers = [(boolean | null)[], (boolean | null)[]];
/** لقطة التقدّم لمن يريد استكمال اللعبة بعد مغادرتها. */
export interface LooksSnap {
  phase: Phase; names: [string, string]; qi: number; answers: Answers; looks: [Look, Look]; unl: [Unl, Unl];
  confirmed: [boolean[], boolean[]]; chosen: number | null; last: { ok: boolean; timeout: boolean } | null;
}

export const LooksGame: React.FC<{
  questions: LooksQView[];
  /** مهلة السؤال بالثواني، أو null بلا مؤقت. */
  seconds: number | null;
  /** عبارة تظهر فوق رسالة التصحيح (اختيارية). */
  cheer?: (ok: boolean) => React.ReactNode;
  tieText: string;
  how: string;
  /** تظهر «الجولة n من 3» (سؤالان في كل جولة). */
  rounds?: boolean;
  saved: LooksSave | null;
  done: boolean;
  snapshot?: LooksSnap | null;
  onSnapshot?: (s: LooksSnap) => void;
  onFinish: (save: LooksSave) => void;
  /** أزرار شاشة النتيجة. */
  finalActions: React.ReactNode;
  shell: (children: React.ReactNode) => React.ReactElement;
}> = ({ questions, seconds, cheer, tieText, how, rounds, saved, done, snapshot, onSnapshot, onFinish, finalActions, shell }) => {
  const WIN_MS = (seconds ?? 0) * 1000;
  const [snap] = useState(() => snapshot ?? null);

  // المغادرة أثناء سؤال مفتوح تعيده إلى شاشة «اعرضي السؤال»
  const [phase, setPhase] = useState<Phase>(snap ? (snap.phase === 'ask' ? 'ready' : snap.phase) : done ? 'final' : 'setup');
  const [names, setNames] = useState<[string, string]>(snap ? snap.names : saved ? saved.names : ['الصقورة الأولى', 'الصقورة الثانية']);
  const [qi, setQi] = useState(snap?.qi ?? 0);
  const [answers, setAnswers] = useState<Answers>(snap?.answers ?? [[null, null, null], [null, null, null]]);
  const [looks, setLooks] = useState<[Look, Look]>(snap ? snap.looks : saved ? saved.looks : [{ ...BASE_LOOK }, { ...BASE_LOOK }]);
  const [unl, setUnl] = useState<[Unl, Unl]>(snap ? snap.unl : saved ? saved.unlocked : [[true, false, false], [true, false, false]]);
  const [confirmed, setConfirmed] = useState<[boolean[], boolean[]]>(snap?.confirmed ?? [[false, false, false], [false, false, false]]);
  const [chosen, setChosen] = useState<number | null>(snap?.chosen ?? null);
  const [last, setLast] = useState<{ ok: boolean; timeout: boolean } | null>(snap?.last ?? null);
  const [remain, setRemain] = useState(WIN_MS);
  const [catIdx, setCatIdx] = useState(0);
  const endAt = useRef(0);
  const resolved = useRef(true);

  const snapRef = useRef(onSnapshot);
  snapRef.current = onSnapshot;
  const touched = useRef(false);
  useEffect(() => {
    // لا نحفظ شاشة البداية قبل أي تغيير (حتى لا تُنشأ لقطة بمجرد الدخول)
    if (!touched.current) { touched.current = true; return; }
    snapRef.current?.({ phase, names, qi, answers, looks, unl, confirmed, chosen, last });
  }, [phase, names, qi, answers, looks, unl, confirmed, chosen, last]);

  // لا مؤثرات صوتية في هذه اللعبة: نكتم الصوت أثناءها فقط (دون تغيير تفضيل الطالبة المحفوظ) ونستعيده عند الخروج
  useEffect(() => {
    const prev = sounds.enabled;
    sounds.enabled = false;
    return () => { sounds.enabled = prev; };
  }, []);

  const nm = (g: 0 | 1) => names[g].trim() || (g === 0 ? 'الصقورة الأولى' : 'الصقورة الثانية');
  const girl = (qi % 2) as 0 | 1;
  const slot = Math.floor(qi / 2) as 0 | 1 | 2; // رقم سؤالها (0..2) = رقم مرحلتها
  const q = questions[qi];
  const correct: [number, number] = [answers[0].filter(a => a === true).length, answers[1].filter(a => a === true).length];
  const validNames = names[0].trim() !== '' && names[1].trim() !== '' && names[0].trim() !== names[1].trim();
  const view = (g: 0 | 1): Unl => [true, unl[g][1], unl[g][2]];

  const start = () => {
    setNames(n => [n[0].trim(), n[1].trim()]);
    setQi(0); setPhase('ready');
  };

  const show = () => {
    resolved.current = false;
    endAt.current = Date.now() + WIN_MS;
    setRemain(WIN_MS);
    setChosen(null); setLast(null);
    setPhase('ask');
  };

  const resolve = (pick: number | null) => {
    if (resolved.current) return;
    resolved.current = true;
    const ok = pick !== null && pick === q.a;
    setChosen(pick);
    setLast({ ok, timeout: pick === null });
    setAnswers(a => { const n: [(boolean | null)[], (boolean | null)[]] = [[...a[0]], [...a[1]]]; n[girl][slot] = ok; return n; });
    if (ok) {
      setUnl(u => { const n: [Unl, Unl] = [[...u[0]] as Unl, [...u[1]] as Unl]; n[girl][slot] = true; return n; });
      goldBurst(40);
    }
    setPhase('feedback');
  };

  // المؤقت: 15 ثانية لكل سؤال؛ انتهاء الوقت = إجابة غير صحيحة
  const resolveRef = useRef(resolve);
  resolveRef.current = resolve;
  useEffect(() => {
    if (phase !== 'ask' || seconds === null) return;
    const t = setInterval(() => {
      const rem = endAt.current - Date.now();
      setRemain(Math.max(0, rem));
      if (rem <= 0) { clearInterval(t); resolveRef.current(null); }
    }, 100);
    return () => clearInterval(t);
  }, [phase, seconds]);

  const finish = () => {
    const c: [number, number] = correct;
    const finalUnl: [Unl, Unl] = unl;
    const save: LooksSave = { names: [nm(0), nm(1)], correct: c, looks, unlocked: finalUnl };
    onFinish(save);
    setPhase('final');
    if (c[0] !== c[1]) goldBurst(90);
  };

  const next = () => {
    if (qi < questions.length - 1) { setQi(qi + 1); setPhase('ready'); } else finish();
  };

  const afterFeedback = () => {
    if (last?.ok) { setCatIdx(0); setPhase('dress'); } else next();
  };

  const confirmDress = () => {
    setConfirmed(c => { const n: [boolean[], boolean[]] = [[...c[0]], [...c[1]]]; n[girl][slot] = true; return n; });
    next();
  };

  const pickOpt = (cat: CatKey, i: number) => setLooks(l => { const n: [Look, Look] = [{ ...l[0] }, { ...l[1] }]; n[girl][cat] = i; return n; });

  const winner = correct[0] === correct[1] ? null : correct[0] > correct[1] ? 0 : 1;
  const stage = STAGES[slot];
  const cat = stage.cats[Math.min(catIdx, stage.cats.length - 1)];
  const fCorrect = saved?.correct ?? correct;
  const fNames = saved?.names ?? [nm(0), nm(1)];
  const fLooks = saved?.looks ?? looks;
  const fUnl = saved?.unlocked ?? unl;
  const fWinner = fCorrect[0] === fCorrect[1] ? null : fCorrect[0] > fCorrect[1] ? 0 : 1;

  const dots = (g: 0 | 1) => (
    <span className="inline-flex gap-1" aria-label="المراحل المفتوحة">
      {[0, 1, 2].map(k => <span key={k} className={`w-2.5 h-2.5 rounded-full ${answers[g][k] === true ? 'bg-amber-400' : answers[g][k] === false ? 'bg-rose-400' : 'bg-white/25'}`} />)}
    </span>
  );

  const avatarCard = (g: 0 | 1, small?: boolean) => (
    <div className={`rounded-3xl p-3 text-center border-2 transition-colors ${phase !== 'setup' && phase !== 'final' && girl === g ? 'bg-white/5' : 'border-transparent'}`}
      style={phase !== 'setup' && phase !== 'final' && girl === g ? { borderColor: TEAM[g] } : { borderColor: '#ffffff14' }}>
      <div className={`mx-auto ${small ? 'w-28 sm:w-36' : 'w-36 sm:w-44'}`}>
        <Avatar look={looks[g]} unlocked={view(g)} girl={g} className="w-full h-auto" label={`شخصية ${nm(g)}`} />
      </div>
      <p className="mt-1 font-display text-lg sm:text-xl break-words" style={{ color: TEAM[g] }}>{nm(g)}</p>
      <p className="text-sm text-slate-100">النقاط: <b className="text-amber-300 font-display text-lg">{correct[g]}</b> · الإجابات الصحيحة {correct[g]}</p>
      <div className="mt-1 flex justify-center">{dots(g)}</div>
    </div>
  );

  return shell(
    <>
      {phase === 'setup' && (
        <div className="max-w-4xl mx-auto animate-in">
          <div className="grid grid-cols-2 gap-3 sm:gap-6">
            {([0, 1] as const).map(g => <React.Fragment key={g}>{avatarCard(g)}</React.Fragment>)}
          </div>
          <div className="section-card rounded-3xl p-5 sm:p-7 mt-4">
            <h2 className="font-display text-2xl text-white">كيف تلعبان؟</h2>
            <p className="mt-1 text-[15px] leading-loose text-slate-200">{how}</p>
            <div className="mt-4 grid sm:grid-cols-2 gap-4">
              {([0, 1] as const).map(g => (
                <label key={g} className="block text-sm text-slate-200">
                  اسم الطالبة {g === 0 ? 'الأولى' : 'الثانية'}
                  <input value={names[g]} maxLength={20}
                    onChange={e => setNames(n => (g === 0 ? [e.target.value.slice(0, 20), n[1]] : [n[0], e.target.value.slice(0, 20)]))}
                    className="mt-1 w-full h-12 rounded-xl border bg-slate-950/60 px-4 text-white text-lg focus:outline-none focus:border-amber-400" style={{ borderColor: `${TEAM[g]}88` }} />
                </label>
              ))}
            </div>
            {names[0].trim() !== '' && names[0].trim() === names[1].trim() && <p className="mt-2 text-sm text-rose-300">اختاري اسمين مختلفين.</p>}
            <GoldBtn className="mt-5" disabled={!validNames} onClick={start}>ابدئي التحدي</GoldBtn>
          </div>
        </div>
      )}

      {phase !== 'setup' && phase !== 'final' && (
        <div className="max-w-5xl mx-auto">
          <p className="mb-2 text-center text-sm text-slate-200" aria-live="polite">{rounds && <>الجولة <b className="text-amber-300 font-display text-lg">{Math.floor(qi / 2) + 1}</b> من 3 · </>}السؤال <b className="text-amber-300 font-display text-lg">{qi + 1}</b> من 6 · الدور على <b style={{ color: TEAM[girl] }}>{nm(girl)}</b> (سؤالها {slot + 1} من 3)</p>
          <div className="mb-3 h-2 rounded-full bg-white/10 overflow-hidden" role="progressbar" aria-valuemin={0} aria-valuemax={6} aria-valuenow={qi + (phase === 'feedback' || phase === 'dress' ? 1 : 0)}>
            <div className="h-full bg-gradient-to-l from-amber-300 to-amber-500 transition-all duration-500" style={{ width: `${((qi + (phase === 'feedback' || phase === 'dress' ? 1 : 0)) / 6) * 100}%` }} />
          </div>

          {phase !== 'dress' && (
            <div className="grid grid-cols-2 lg:grid-cols-[200px_minmax(0,1fr)_200px] gap-3 lg:gap-4 items-start">
              <div className="order-1">{avatarCard(0, true)}</div>
              <div className="order-3 col-span-2 lg:col-span-1 lg:order-2 min-w-0">
                {phase === 'ready' && (
                  <div className="section-card rounded-3xl p-6 text-center animate-in">
                    <p className="text-sm text-amber-300">السؤال {qi + 1} من 6</p>
                    <p className="mt-1 font-display text-3xl" style={{ color: TEAM[girl] }}>دور {nm(girl)}</p>
                    <p className="mt-1 text-slate-200">{seconds !== null ? `أمامك ${seconds} ثانية للإجابة. هل أنتِ جاهزة؟` : 'خذي وقتك في الحل. هل أنتِ جاهزة؟'}</p>
                    <GoldBtn className="mt-4" onClick={show}>اعرضي السؤال</GoldBtn>
                  </div>
                )}
                {(phase === 'ask' || phase === 'feedback') && (
                  <div className={`section-card rounded-3xl p-5 sm:p-6 animate-in ${phase === 'ask' && seconds !== null && remain <= 5000 ? 'ring-2 ring-rose-400/80' : ''}`} key={qi}>
                    <div className="flex items-start gap-4">
                      <h3 className="flex-1 min-w-0 text-xl sm:text-2xl leading-[2.1] text-white">{q.q}</h3>
                      {phase === 'ask' && seconds !== null && <Ring remain={remain} total={WIN_MS} />}
                    </div>
                    {phase === 'ask' && seconds !== null && remain <= 5000 && <p className="mt-1 text-rose-300 font-bold animate-pulse" role="alert">اقترب الوقت!</p>}
                    <div className="mt-4 grid gap-2.5" role="group" aria-label="الخيارات">
                      {q.options.map((opt, i) => {
                        const st = phase === 'ask' ? 'idle' : i === q.a ? 'right' : i === chosen ? 'wrong' : 'dim';
                        const cls = st === 'idle' ? 'border-white/15 bg-slate-900/60 hover:border-amber-400/70 hover:bg-amber-400/10'
                          : st === 'right' ? 'border-amber-400 bg-amber-400/20 text-amber-100' : st === 'wrong' ? 'border-rose-400/70 bg-rose-500/15 text-rose-200' : 'border-white/10 bg-slate-900/40 opacity-60';
                        return (
                          <button key={i} type="button" disabled={phase !== 'ask'} onClick={() => resolve(i)}
                            className={`w-full flex items-center gap-3 text-right rounded-2xl border px-4 py-3 text-[16px] sm:text-lg leading-relaxed text-white transition-colors disabled:cursor-default ${cls}`}>
                            <span className="shrink-0 w-8 h-8 rounded-full border border-current/40 grid place-items-center font-display text-sm text-amber-300">{LETTERS[i]}</span>
                            <span className="min-w-0 flex-1">{opt}</span>
                          </button>
                        );
                      })}
                    </div>
                    {phase === 'feedback' && last && (
                      <>
                        {cheer && <div className="mt-4">{cheer(last.ok)}</div>}
                        <Banner tone={last.ok ? 'ok' : 'no'} title={last.timeout ? LOOKS_PHRASES.timeout : last.ok ? LOOKS_PHRASES.ok : LOOKS_PHRASES.no} className="mt-4">
                          {last.ok ? <p>+1 نقطة لـ <b>{nm(girl)}</b>، وفُتحت لها مرحلة «{stage.title}».</p> : <p>لا نقطة ولا مرحلة جديدة لهذا السؤال.</p>}
                          {q.answer}
                        </Banner>
                        <GoldBtn className="mt-3" onClick={afterFeedback}>{last.ok ? 'نسّقي إطلالتك' : qi < questions.length - 1 ? 'السؤال التالي' : 'عرض النتيجة النهائية'}</GoldBtn>
                      </>
                    )}
                  </div>
                )}
              </div>
              <div className="order-2 lg:order-3">{avatarCard(1, true)}</div>
            </div>
          )}

          {phase === 'dress' && (
            <div className="grid md:grid-cols-[minmax(0,260px)_minmax(0,1fr)] gap-4 items-start animate-in">
              <div className="section-card rounded-3xl p-4 text-center md:sticky md:top-20">
                <div className="mx-auto w-48 sm:w-56"><Avatar look={looks[girl]} unlocked={view(girl)} girl={girl} className="w-full h-auto" label={`إطلالة ${nm(girl)}`} /></div>
                <p className="mt-1 font-display text-xl" style={{ color: TEAM[girl] }}>{nm(girl)}</p>
              </div>
              <div className="section-card rounded-3xl p-4 sm:p-6 min-w-0">
                <p className="text-sm text-amber-300">المرحلة {stage.id} من 3</p>
                <h2 className="font-display text-2xl sm:text-3xl text-white">{stage.title}</h2>
                <p className="mt-1 text-[15px] text-slate-200">{stage.hint}</p>
                <div className="mt-3 flex gap-2 flex-wrap" role="tablist" aria-label="فئات التنسيق">
                  {stage.cats.map((c, k) => (
                    <button key={c} type="button" role="tab" aria-selected={cat === c} onClick={() => setCatIdx(k)}
                      className={`h-10 px-4 rounded-full border text-sm ${cat === c ? 'border-amber-400 bg-amber-400/15 text-amber-200' : 'border-white/20 text-slate-200 hover:border-amber-400/50'}`}>{CATALOG[c].label}</button>
                  ))}
                </div>
                <div className="mt-3 grid grid-cols-3 sm:grid-cols-4 gap-2.5" role="group" aria-label={CATALOG[cat].label}>
                  {CATALOG[cat].optional && <Swatch cat={cat} i={-1} look={looks[girl]} unlocked={view(girl)} girl={girl} selected={looks[girl][cat] === -1} locked={confirmed[girl][slot]} onPick={() => pickOpt(cat, -1)} />}
                  {CATALOG[cat].opts.map((_, i) => <Swatch key={i} cat={cat} i={i} look={looks[girl]} unlocked={view(girl)} girl={girl} selected={looks[girl][cat] === i} locked={confirmed[girl][slot]} onPick={() => pickOpt(cat, i)} />)}
                </div>
                <p className="mt-3 text-[12px] text-slate-400">جرّبي ما تشائين؛ التبديل حر قبل الاعتماد، والملابس لا تؤثر في النقاط أو الفوز.{slot === 2 ? ' عاينّي إطلالتك النهائية على اليمين قبل اعتمادها.' : ''}</p>
                <GoldBtn className="mt-4" onClick={confirmDress}><Check className="w-5 h-5" aria-hidden="true" /> اعتماد الإطلالة</GoldBtn>
              </div>
            </div>
          )}
        </div>
      )}

      {phase === 'final' && (
        <div className="max-w-5xl mx-auto animate-in">
          <section className="relative rounded-[30px] overflow-hidden border hairline" aria-label="شاشة النتيجة النهائية">
            {/* مختبر كيميائي */}
            <svg viewBox="0 0 800 120" className="absolute inset-x-0 top-0 w-full h-40 opacity-90" aria-hidden="true" preserveAspectRatio="none">
              <rect width="800" height="120" fill="#0f2358" />
              <rect y="86" width="800" height="34" fill="#13265a" />
              {[60, 180, 320, 470, 620, 740].map((x, i) => (
                <g key={x} transform={`translate(${x} 36)`}>
                  <path d="M-8 0 H8 V22 L22 52 H-22 L-8 22 Z" fill={['#6f9bf5', '#ddb455', '#97b9ff'][i % 3]} fillOpacity="0.55" stroke="#cfd9f5" strokeWidth="2" />
                </g>
              ))}
              <path d="M0 86 H800" stroke={GOLD} strokeWidth="3" />
            </svg>
            <div className="relative pt-6 pb-6 px-3 sm:px-8" style={{ background: 'linear-gradient(180deg, transparent 0, rgba(10,26,68,0.55) 140px, rgba(10,26,68,0.85))' }}>
              <h2 className="text-center font-display text-3xl sm:text-4xl text-white">خبيرتا المختبر</h2>
              <div className="mt-3 grid grid-cols-2 gap-2 sm:gap-8">
                {([0, 1] as const).map(g => (
                  <div key={g} className={`text-center rounded-3xl p-2 sm:p-3 ${fWinner === g ? 'ring-2 ring-amber-400 bg-amber-400/10' : ''}`}>
                    <div className="mx-auto w-40 sm:w-60"><Avatar look={fLooks[g]} unlocked={[true, fUnl[g][1], fUnl[g][2]]} girl={g} className="w-full h-auto" label={`الإطلالة النهائية لـ ${fNames[g]}`} /></div>
                    <p className="font-display text-xl sm:text-2xl" style={{ color: TEAM[g] }}>{fNames[g]}</p>
                    <p className="text-slate-100">الإجابات الصحيحة: <b className="text-amber-300 font-display text-2xl">{fCorrect[g]}</b> من 3</p>
                    <p className="text-slate-100">النقاط: <b className="text-amber-300 font-display text-2xl">{fCorrect[g]}</b></p>
                    <ul className="mt-1 text-[12px] leading-relaxed text-slate-300">
                      {(['jilbab', 'hijab', 'shoes'] as CatKey[]).map(c => <li key={c}>{CATALOG[c].label}: {CATALOG[c].opts[fLooks[g][c]]?.n}</li>)}
                      {fUnl[g][1] && (['bag', 'acc', 'extra'] as CatKey[]).filter(c => fLooks[g][c] >= 0).map(c => <li key={c}>{CATALOG[c].label}: {CATALOG[c].opts[fLooks[g][c]]?.n}</li>)}
                      {fUnl[g][2] && (['coat', 'goggles', 'gloves'] as CatKey[]).map(c => <li key={c}>{CATALOG[c].label}: {CATALOG[c].opts[fLooks[g][c]]?.n}</li>)}
                      {!fUnl[g][1] && <li className="text-slate-500"><Lock className="inline w-3 h-3" aria-hidden="true" /> اللمسات الشخصية لم تُفتح</li>}
                      {!fUnl[g][2] && <li className="text-slate-500"><Lock className="inline w-3 h-3" aria-hidden="true" /> مرحلة خبيرة المختبر لم تُفتح</li>}
                    </ul>
                  </div>
                ))}
              </div>
              <div className="mt-4 text-center" role="status">
                {fWinner === null
                  ? <p className="font-display text-3xl sm:text-4xl text-amber-300">{tieText}</p>
                  : <p className="font-display text-3xl sm:text-4xl" style={{ color: TEAM[fWinner] }}>🏆 الفائزة: {fNames[fWinner]}</p>}
                <p className="mt-1 text-[13px] text-slate-300">الفوز يُحسب بعدد الإجابات العلمية الصحيحة فقط، وليس بجمال الملابس.</p>
              </div>
              <div className="mt-4 flex flex-wrap justify-center gap-3">{finalActions}</div>
            </div>
          </section>
        </div>
      )}
    </>,
  );
};

export const Looks: React.FC<{ api: IsoApi; onHub: () => void; onGo: (g: GameId) => void; onReset: () => void }> = ({ api, onHub, onGo, onReset }) => {
  const saved = api.data.looks;
  return (
    <LooksGame
      questions={LOOKS_QUESTIONS.map(q => ({ q: <QuestionText q={q.q} />, options: q.o.map((opt, i) => <OptionView key={i} opt={opt} />), a: q.a }))}
      seconds={LOOKS_SECONDS}
      tieText="تعادل الصقورات!"
      how={META.how}
      saved={saved}
      done={Boolean(api.data.results.looks && saved)}
      onFinish={save => { api.commit('looks', { done: 20 }); api.saveLooks(save); }}
      finalActions={<>
        <GoldBtn onClick={onHub}>القائمة الرئيسية للمختبر</GoldBtn>
        <QuietBtn onClick={() => onGo('clock')}>لعبة أخرى</QuietBtn>
        <QuietBtn onClick={onReset}>إعادة اللعب</QuietBtn>
      </>}
      shell={children => (
        <GameShell meta={META} points={saved ? api.data.results.looks?.pts ?? 0 : 0} done={api.data.results} onHub={onHub} onGo={onGo} onReset={onReset} silent>{children}</GameShell>
      )}
    />
  );
};
