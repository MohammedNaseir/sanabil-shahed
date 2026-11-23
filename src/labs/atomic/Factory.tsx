/**
 * اللعبة 4 — مصنع الأرقام: شاشة المصنع تعرض المسألة، وللطالب لوحة أرقام وعمليات (كسور، أعداد عشرية، أسس، صيغة علمية)
 * يدخل بها خطوات الحل والناتج النهائي. «شغّل المصنع» يتحقق من الناتج؛ فإن صح دارت التروس وظهرت بطاقة النتيجة،
 * وإن لم يصح أضاء إنذار أحمر. المسألة الثالثة جزآن يُفحص كل منهما على حدة ولا تكتمل إلا بصحتهما معًا.
 */
import React, { useRef, useState } from 'react';
import { Delete } from 'lucide-react';
import { FACTORY_PROBLEMS, GAMES, NO_PHRASES, OK_PHRASES, type FactoryPart, type FactoryProblem } from './data';
import { closeTo, evaluate, fmt } from './calc';
import type { AtomicApi } from './state';
import { Banner, GOLD, GoldBtn, GameIntro, GameShell, QuietBtn, ResultCard, goldBurst } from './ui';
import { pick } from '../../engine/texts';
import { sounds } from '../../utils/audio';

const META = GAMES[3];
const KEYS = ['7', '8', '9', '÷', '4', '5', '6', '×', '1', '2', '3', '−', '0', '.', '^', '+', '(', ')', '/', '×10^'];

const Machine: React.FC<{ running: boolean; alarm: boolean; label: string }> = ({ running, alarm, label }) => (
  <svg viewBox="0 0 360 150" className="w-full h-auto" role="img" aria-label={running ? 'المصنع يعمل' : alarm ? 'إنذار: الناتج غير صحيح' : 'المصنع متوقف'}>
    <rect x="6" y="20" width="348" height="112" rx="16" fill="#0f2358" stroke={GOLD} strokeWidth="3" />
    {/* شاشة */}
    <rect x="24" y="34" width="150" height="54" rx="8" fill="#050d24" stroke="#6f9bf5" strokeWidth="2" />
    <text x="99" y="66" textAnchor="middle" fontSize="15" fontWeight="800" fill={GOLD} fontFamily="Cairo, sans-serif">{label}</text>
    {/* تروس */}
    {[[222, 62, 26], [268, 90, 18], [312, 56, 14]].map(([cx, cy, r], i) => (
      <g key={i} className={running ? (i % 2 ? 'gear-spin-rev' : 'gear-spin') : ''} style={{ transformOrigin: `${cx}px ${cy}px`, transformBox: 'view-box' }}>
        <circle cx={cx} cy={cy} r={r} fill="#1f3f99" stroke={GOLD} strokeWidth="3" />
        {Array.from({ length: 8 }, (_, k) => {
          const a = (k * Math.PI) / 4;
          return <rect key={k} x={cx - 3} y={cy - r - 6} width="6" height="10" rx="1.5" fill={GOLD} transform={`rotate(${(a * 180) / Math.PI} ${cx} ${cy})`} />;
        })}
        <circle cx={cx} cy={cy} r={r / 4} fill="#0b1838" />
      </g>
    ))}
    {/* سير ناقل */}
    <rect x="24" y="104" width="312" height="14" rx="7" fill="#050d24" stroke="#6f9bf5" strokeWidth="1.5" />
    <g className={running ? 'belt-move' : ''}>
      {Array.from({ length: 10 }, (_, k) => <rect key={k} x={32 + k * 32} y="108" width="14" height="6" rx="2" fill="#6f9bf5" opacity="0.6" />)}
    </g>
    {running && <g className="mass-pop"><rect x="150" y="90" width="34" height="14" rx="4" fill={GOLD} /><text x="167" y="101" textAnchor="middle" fontSize="10" fontWeight="800" fill="#0b1838">✓</text></g>}
    {/* لمبة الحالة */}
    <circle cx="190" cy="48" r="9" fill={alarm ? '#fb7185' : running ? GOLD : '#334155'} className={alarm ? 'alarm-blink' : ''} />
  </svg>
);

const PartBox: React.FC<{
  part: FactoryPart; done: number | undefined; wrong: number; value: string; active: boolean;
  onFocus: () => void; onChange: (v: string) => void; onRun: () => void; msg: { tone: 'ok' | 'no'; text: string } | null;
}> = ({ part, done, value, active, onFocus, onChange, onRun, msg }) => {
  const live = value.trim() ? evaluate(value) : NaN;
  return (
    <div className={`rounded-2xl border-2 p-4 transition-colors ${done != null ? 'border-amber-400/70 bg-amber-400/10' : active ? 'border-amber-300/70 bg-slate-950/40' : 'border-white/15 bg-slate-950/30'}`}>
      <p className="text-sm text-amber-300">{part.label}</p>
      {done == null ? (
        <>
          <div className="mt-2 flex items-center gap-3 flex-wrap">
            <input
              value={value}
              onFocus={onFocus}
              onClick={onFocus}
              onChange={e => onChange(e.target.value.slice(0, 40))}
              inputMode="decimal"
              dir="ltr"
              placeholder="الناتج النهائي"
              aria-label={`الناتج النهائي: ${part.label}`}
              className="w-56 h-12 rounded-xl border border-white/25 bg-slate-950/70 px-3 text-center font-mono text-lg text-white focus:outline-none focus:border-amber-400"
            />
            <span className="text-slate-200">{part.unit}</span>
            <GoldBtn onClick={onRun} disabled={!value.trim()}>⚙️ شغّل المصنع</GoldBtn>
          </div>
          {value.trim() && <p className="mt-1.5 text-[12px] text-slate-400" dir="ltr">= {Number.isFinite(live) ? fmt(live) : 'تعبير غير صالح'}</p>}
        </>
      ) : (
        <p className="mt-1 text-[15px] leading-loose text-white">{part.solution} <b className="text-amber-300">+{done} نقطة</b></p>
      )}
      {msg && <Banner tone={msg.tone} className="mt-3">{msg.text}</Banner>}
    </div>
  );
};

const Problem: React.FC<{
  idx: number; p: FactoryProblem;
  done: Record<string, number>;
  onPart: (part: FactoryPart, pts: number) => void;
}> = ({ idx, p, done, onPart }) => {
  const [steps, setSteps] = useState<{ expr: string; v: number }[]>([]);
  const [line, setLine] = useState('');
  const [vals, setVals] = useState<Record<string, string>>({});
  const [wrong, setWrong] = useState<Record<string, number>>({});
  const [msgs, setMsgs] = useState<Record<string, { tone: 'ok' | 'no'; text: string } | null>>({});
  const [target, setTarget] = useState<'step' | string>('step');
  const [alarm, setAlarm] = useState(false);
  const stepRef = useRef<HTMLInputElement>(null);

  const allDone = p.parts.every(x => done[x.id] != null);
  const anyRunning = p.parts.some(x => done[x.id] != null);

  const insert = (t: string) => {
    sounds.click();
    if (target === 'step') setLine(l => (l + t).slice(0, 60));
    else setVals(v => ({ ...v, [target]: ((v[target] ?? '') + t).slice(0, 40) }));
  };
  const backspace = () => {
    if (target === 'step') setLine(l => l.slice(0, -1));
    else setVals(v => ({ ...v, [target]: (v[target] ?? '').slice(0, -1) }));
  };
  const clearTarget = () => {
    if (target === 'step') setLine('');
    else setVals(v => ({ ...v, [target]: '' }));
  };

  const addStep = () => {
    const v = evaluate(line);
    if (!line.trim()) return;
    if (!Number.isFinite(v)) { sounds.wrong(); setAlarm(true); setMsgs(m => ({ ...m, step: { tone: 'no', text: 'هذه الخطوة غير صالحة حسابيًا؛ راجع الأقواس والعمليات.' } })); return; }
    setAlarm(false); setMsgs(m => ({ ...m, step: null }));
    setSteps(s => [...s, { expr: line, v }]);
    setLine('');
  };

  const run = (part: FactoryPart) => {
    const v = evaluate(vals[part.id] ?? '');
    if (closeTo(v, part.answer, part.tol)) {
      const pts = (wrong[part.id] ?? 0) === 0 ? part.pts : Math.round(part.pts / 2);
      setAlarm(false);
      sounds.correct(); sounds.vaultOpen(); goldBurst(70);
      setMsgs(m => ({ ...m, [part.id]: { tone: 'ok', text: pick(OK_PHRASES) } }));
      onPart(part, pts);
    } else {
      sounds.wrong();
      setAlarm(true);
      setWrong(w => ({ ...w, [part.id]: (w[part.id] ?? 0) + 1 }));
      setMsgs(m => ({ ...m, [part.id]: { tone: 'no', text: Number.isFinite(v) ? pick(NO_PHRASES) : 'الناتج المدخل غير مفهوم؛ استخدم الأرقام والعمليات من اللوحة.' } }));
    }
  };

  return (
    <div className="space-y-4">
      <div className="max-w-md mx-auto"><Machine running={anyRunning && !alarm} alarm={alarm} label={`مسألة ${idx + 1}`} /></div>
      <div className="section-card rounded-3xl p-5 sm:p-6 space-y-3">
        <h3 className="font-display text-xl text-amber-300">{p.title}</h3>
        <p className="text-[17px] sm:text-xl leading-[2.1] text-white whitespace-pre-line">{p.text}</p>
        {p.note && <p className="text-[13px] text-sky-200">ℹ️ {p.note}</p>}
      </div>

      <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,320px)] gap-4 items-start">
        <div className="space-y-3">
          {/* خطوات الحل */}
          <div className="section-card rounded-3xl p-4 sm:p-5">
            <p className="text-[13px] text-amber-300 mb-2">📝 خطوات الحل (اختيارية للمراجعة)</p>
            <ol className="space-y-1.5 mb-3" aria-label="الخطوات المدخلة">
              {steps.map((s, k) => (
                <li key={k} className="flex items-center justify-between gap-3 rounded-xl bg-slate-950/50 border hairline px-3 py-2 font-mono text-[15px] text-white" dir="ltr">
                  <span>{s.expr}</span><span className="text-amber-300">= {fmt(s.v)}</span>
                </li>
              ))}
              {steps.length === 0 && <li className="text-slate-400 text-sm">لم تُدخل خطوات بعد.</li>}
            </ol>
            <div className="flex gap-2 flex-wrap">
              <input ref={stepRef} value={line} onFocus={() => setTarget('step')} onClick={() => setTarget('step')} onChange={e => setLine(e.target.value.slice(0, 60))}
                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addStep(); } }}
                dir="ltr" placeholder="مثال: 17.5 × 12" aria-label="خطوة حل"
                className={`flex-1 min-w-[160px] h-11 rounded-xl border bg-slate-950/70 px-3 font-mono text-white focus:outline-none ${target === 'step' ? 'border-amber-400' : 'border-white/25'}`} />
              <QuietBtn onClick={addStep} disabled={!line.trim()}>أضف الخطوة</QuietBtn>
            </div>
            {msgs.step && <Banner tone="no" className="mt-3">{msgs.step.text}</Banner>}
          </div>

          {p.parts.map(part => (
            <PartBox key={part.id} part={part} done={done[part.id]} wrong={wrong[part.id] ?? 0}
              value={vals[part.id] ?? ''} active={target === part.id}
              onFocus={() => setTarget(part.id)} onChange={v => setVals(x => ({ ...x, [part.id]: v }))}
              onRun={() => run(part)} msg={msgs[part.id] ?? null} />
          ))}
          {p.parts.length > 1 && !allDone && anyRunning && <Banner tone="info">أحد الجزأين صحيح؛ المسألة لا تكتمل إلا بصحة الجزأين معًا.</Banner>}
        </div>

        {/* لوحة التحكم */}
        <div className="section-card rounded-3xl p-4" aria-label="لوحة إدخال الأرقام والعمليات">
          <p className="text-[12px] text-slate-300 mb-2">يُكتب في: <b className="text-amber-300">{target === 'step' ? 'خطوة الحل' : 'الناتج النهائي'}</b></p>
          <div className="grid grid-cols-4 gap-2" dir="ltr">
            {KEYS.map(k => (
              <button key={k} type="button" onClick={() => insert(k === '−' ? '-' : k === '×10^' ? '×10^' : k)}
                className={`h-11 rounded-xl border border-white/20 bg-slate-900/70 text-white font-mono text-lg hover:border-amber-400/70 active:scale-95 transition ${/[÷×−+^]/.test(k) ? 'text-amber-300' : ''} ${k === '×10^' ? 'text-sm' : ''}`}>
                {k}
              </button>
            ))}
            <button type="button" onClick={backspace} className="h-11 rounded-xl border border-rose-400/40 text-rose-200 grid place-items-center hover:bg-rose-500/10" aria-label="حذف حرف"><Delete className="w-5 h-5" /></button>
            <button type="button" onClick={clearTarget} className="h-11 col-span-3 rounded-xl border border-white/20 text-slate-200 text-sm hover:border-amber-400/70">مسح الحقل</button>
          </div>
          <p className="mt-3 text-[11px] leading-relaxed text-slate-400">يدعم الكسور (/)، الأعداد العشرية، الأسس (^)، والصيغة العلمية مثل 1.66×10^-24.</p>
        </div>
      </div>
    </div>
  );
};

export const Factory: React.FC<{ api: AtomicApi; onBack: () => void; onReset: () => void }> = ({ api, onBack, onReset }) => {
  const saved = api.data.results.factory;
  const [phase, setPhase] = useState<'intro' | 'play' | 'result'>(saved ? 'result' : 'intro');
  const [tab, setTab] = useState(0);
  const [done, setDone] = useState<Record<string, number>>({});
  const total = FACTORY_PROBLEMS.flatMap(p => p.parts).length;
  const pts = saved ? saved.pts : Object.values(done).reduce((a, b) => a + b, 0);
  const problemDone = (k: number) => FACTORY_PROBLEMS[k].parts.every(x => done[x.id] != null);
  const allDone = FACTORY_PROBLEMS.every((_, k) => problemDone(k));

  const onPart = (part: FactoryPart, p: number) => {
    setDone(d => {
      if (d[part.id] != null) return d;
      const nd = { ...d, [part.id]: p };
      if (Object.keys(nd).length === total) api.setResult('factory', { pts: Object.values(nd).reduce((a, b) => a + b, 0), correct: total, total });
      return nd;
    });
  };

  return (
    <GameShell meta={META} points={pts} onBack={onBack} onReset={onReset}>
      {phase === 'intro' && <GameIntro meta={META} icon="🏭" onStart={() => setPhase('play')} />}
      {phase === 'play' && (
        <div className="max-w-5xl mx-auto">
          <div className="flex justify-center gap-2 mb-4 flex-wrap" role="tablist" aria-label="مسائل المصنع">
            {FACTORY_PROBLEMS.map((_, k) => (
              <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => { sounds.click(); setTab(k); }}
                className={`h-10 px-4 rounded-full text-sm border ${tab === k ? 'border-amber-400 bg-amber-400/15 text-amber-200' : problemDone(k) ? 'border-amber-400/40 text-amber-300' : 'border-white/20 text-slate-200'}`}>
                المسألة {k + 1}{problemDone(k) ? ' ✓' : ''}
              </button>
            ))}
          </div>
          <Problem key={tab} idx={tab} p={FACTORY_PROBLEMS[tab]} done={done} onPart={onPart} />
          <div className="mt-5 flex flex-wrap gap-3 justify-center">
            {tab < FACTORY_PROBLEMS.length - 1 && problemDone(tab) && <GoldBtn onClick={() => setTab(tab + 1)}>المسألة التالية</GoldBtn>}
            {allDone && <GoldBtn onClick={() => setPhase('result')}>عرض النتيجة</GoldBtn>}
          </div>
        </div>
      )}
      {phase === 'result' && <ResultCard title="المصنع يعمل بكامل طاقته!" pts={pts} correct={saved?.correct ?? total} total={total} onBack={onBack} />}
    </GameShell>
  );
};
