/**
 * مختبر الأسئلة | محطة الكتلة الذرية — الغلاف: شاشة البداية، شاشة الألعاب الخمس، الألعاب، وشاشة الختام.
 * التنقل عبر الرابط (#/atomic/…). دوري الكرة الطائرة هو التحدي الختامي ويُفتح بعد إنجاز الألعاب الأربع الأولى.
 */
import React, { useEffect } from 'react';
import { ArrowLeft, ArrowRight, Check, Lock } from 'lucide-react';
import type { AtomicStage } from '../../utils/routing';
import { FINALE_QUOTE, GAMES, INTRO_QUOTE, INTRO_TITLE, type GameId } from './data';
import { useAtomicState } from './state';
import { Box } from './Box';
import { Factory } from './Factory';
import { Falcon } from './Falcon';
import { Order } from './Order';
import { Volley } from './Volley';
import { GOLD, GoldBtn, QuietBtn, goldBurst } from './ui';
import { SoundToggle } from '../ratio/ui';
import { sounds } from '../../utils/audio';

const ICONS: Record<GameId, string> = { falcon: '🦅', box: '🎁', order: '🧩', factory: '🏭', volley: '🏐' };
const GAME_STAGES = GAMES.map(g => g.id) as string[];

const MiniAtom: React.FC<{ className: string; size: number; color?: string }> = ({ className, size, color = GOLD }) => (
  <svg viewBox="-30 -30 60 60" width={size} height={size} className={`absolute pointer-events-none ${className}`} aria-hidden="true">
    <g fill="none" stroke={color} strokeWidth="1.2" opacity="0.5">
      <ellipse rx="26" ry="9" /><ellipse rx="26" ry="9" transform="rotate(60)" /><ellipse rx="26" ry="9" transform="rotate(120)" />
    </g>
    <circle r="4" fill={color} opacity="0.8" /><circle cx="26" r="2.6" fill="#6f9bf5" />
  </svg>
);

const Welcome: React.FC<{ onStart: () => void; onExit: () => void }> = ({ onStart, onExit }) => (
  <section className="relative min-h-[72vh] flex flex-col items-center justify-center text-center py-6 overflow-hidden" aria-label="محطة الكتلة الذرية">
    <MiniAtom className="chem-spin top-2 right-2 sm:right-16" size={96} />
    <MiniAtom className="chem-spin-rev bottom-8 left-0 sm:left-14" size={112} color="#6f9bf5" />
    {[['¹²C', 'top-20 left-4 sm:left-28 chem-float'], ['u', 'bottom-24 right-6 sm:right-32 chem-float-slow'], ['12 : 1', 'top-[44%] right-0 sm:right-10 chem-float hidden md:block']].map(([t, c]) => (
      <span key={t} className={`absolute pointer-events-none font-mono text-xl sm:text-3xl text-amber-300/40 ${c}`} dir="ltr" aria-hidden="true">{t}</span>
    ))}
    <div className="relative w-28 sm:w-40 stagger"><img src="/falcon_transparent.webp" alt="" className="w-full h-auto drop-shadow-xl" /></div>
    <div className="relative stagger">
      <h1 className="mt-2 font-display text-[2rem] sm:text-5xl text-white leading-tight">{INTRO_TITLE}</h1>
      <p className="mt-5 mx-auto max-w-2xl text-[17px] sm:text-xl leading-loose text-slate-100 whitespace-pre-line">{INTRO_QUOTE}</p>
      <GoldBtn onClick={onStart} className="mt-8 w-full max-w-xs h-14 text-lg">ابدأ التحدي <ArrowLeft className="w-5 h-5" aria-hidden="true" /></GoldBtn>
      <div className="mt-4"><button type="button" onClick={() => { sounds.click(); onExit(); }} className="text-sm text-slate-300 hover:text-amber-200 underline underline-offset-4">العودة إلى مختبرات الأسئلة</button></div>
    </div>
  </section>
);

export const AtomicLab: React.FC<{
  scope: string;
  studentName: string | null;
  stage: AtomicStage;
  onStage: (s: AtomicStage) => void;
  onExit: () => void;
}> = ({ scope, studentName, stage, onStage, onExit }) => {
  const api = useAtomicState(scope);
  const { summary: sum, data } = api;
  const isGame = GAME_STAGES.includes(stage);

  // دوري الكرة الطائرة مقفل حتى تُنجَز الألعاب الأربع الأولى
  const lockedVolley = stage === 'volley' && !sum.firstFourDone && !data.results.volley;
  useEffect(() => { if (lockedVolley) onStage('hub'); }, [lockedVolley, onStage]);

  const back = () => onStage('hub');
  const common = (id: GameId) => ({ api, onBack: back, onReset: () => api.resetGame(id) });

  if (stage === 'welcome') return <Welcome onStart={() => onStage('hub')} onExit={onExit} />;

  if (stage === 'hub') {
    return (
      <div className="py-2 sm:py-6">
        <header className="text-center stagger">
          <div className="flex justify-center"><SoundToggle /></div>
          <p className="mt-3 text-[13px] text-amber-300">مختبر الأسئلة</p>
          <h1 className="mt-1 font-display text-3xl sm:text-5xl text-white">محطة الكتلة الذرية</h1>
          <p className="mt-3 text-[15px] sm:text-lg text-slate-200">أربع ألعاب ثم التحدي الختامي. اختر لعبتك!</p>
        </header>
        <section className="mt-5 max-w-4xl mx-auto" aria-label="تقدمك">
          <div className="flex items-center justify-between text-sm text-slate-200 mb-2">
            <span>أنجزتَ <b className="text-amber-300 font-display text-lg">{sum.doneN}</b> من {GAMES.length} ألعاب</span>
            <span><b className="text-amber-300 font-display text-lg">{sum.points}</b> نقطة</span>
          </div>
          <div className="grid grid-cols-5 gap-1.5" role="progressbar" aria-valuemin={0} aria-valuemax={5} aria-valuenow={sum.doneN}>
            {GAMES.map(g => <div key={g.id} className="h-3 rounded-full bg-white/10 overflow-hidden"><div className="h-full bg-gradient-to-l from-amber-300 to-amber-500 transition-all duration-700" style={{ width: data.results[g.id] ? '100%' : '0%' }} /></div>)}
          </div>
        </section>

        <div className="mt-6 flex flex-wrap justify-center gap-4 stagger">
          {GAMES.map((g, i) => {
            const r = data.results[g.id];
            const locked = g.id === 'volley' && !sum.firstFourDone && !r;
            return (
              <article key={g.id} className={`section-card rounded-[26px] p-5 flex flex-col w-full sm:w-[calc(50%-0.5rem)] lg:w-[calc(33.333%-0.7rem)] relative ${locked ? 'opacity-80' : ''}`}>
                <span className="absolute top-4 left-4 w-8 h-8 rounded-full bg-amber-400 text-slate-950 font-display grid place-items-center text-sm">{i + 1}</span>
                <div className="flex items-center gap-4">
                  <div className="w-20 h-20 shrink-0 rounded-2xl bg-slate-950/50 border hairline grid place-items-center text-4xl" aria-hidden="true">{locked ? <Lock className="w-8 h-8 text-amber-300" /> : ICONS[g.id]}</div>
                  <div className="min-w-0"><h2 className="font-display text-2xl text-white leading-tight">{g.title}</h2><p className="text-sm text-amber-300">{g.tag}</p></div>
                </div>
                <div className="mt-auto pt-5 flex items-center justify-between gap-3">
                  <span className={`text-[13px] ${r ? 'text-amber-300' : 'text-slate-300'}`}>
                    {r ? <><Check className="inline w-4 h-4 -mt-0.5" aria-hidden="true" /> {r.pts} نقطة</> : locked ? 'تُفتح بعد الألعاب الأربع' : 'لم تُلعب بعد'}
                  </span>
                  <GoldBtn disabled={locked} onClick={() => onStage(g.id)} className="h-11 px-5 text-sm">{r ? 'العب مجددًا' : 'ادخل اللعبة'}</GoldBtn>
                </div>
              </article>
            );
          })}
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <QuietBtn onClick={onExit}><ArrowRight className="w-4 h-4" aria-hidden="true" /> العودة إلى مختبرات الأسئلة</QuietBtn>
          {sum.allDone ? <GoldBtn onClick={() => onStage('finale')}>🏆 النتيجة الإجمالية</GoldBtn> : <span className="text-sm text-slate-300">أنجز الألعاب الخمس لتظهر نتيجتك الإجمالية.</span>}
        </div>
      </div>
    );
  }

  if (stage === 'finale') {
    const m = data.match;
    return <Finale studentName={studentName} sum={sum} data={data} m={m} onHub={back} />;
  }

  if (isGame && !lockedVolley) {
    const id = stage as GameId;
    return (
      <React.Fragment key={`${id}-${api.resets[id]}`}>
        {id === 'falcon' && <Falcon {...common(id)} />}
        {id === 'box' && <Box {...common(id)} />}
        {id === 'order' && <Order {...common(id)} />}
        {id === 'factory' && <Factory {...common(id)} />}
        {id === 'volley' && <Volley {...common(id)} />}
      </React.Fragment>
    );
  }
  return null;
};

const Finale: React.FC<{
  studentName: string | null;
  sum: ReturnType<typeof useAtomicState>['summary'];
  data: ReturnType<typeof useAtomicState>['data'];
  m: ReturnType<typeof useAtomicState>['data']['match'];
  onHub: () => void;
}> = ({ studentName, sum, data, m, onHub }) => {
  useEffect(() => { if (sum.allDone) goldBurst(80); }, [sum.allDone]);
  return (
    <section className="py-4 sm:py-8 max-w-3xl mx-auto text-center" aria-label="النتيجة الإجمالية">
      <div className="section-card rounded-[30px] p-6 sm:p-10 animate-in">
        <p className="text-[34px]" aria-hidden="true">🦅</p>
        <h1 className="mt-1 font-display text-3xl sm:text-5xl text-white">النتيجة الإجمالية</h1>
        <p className="mt-5 text-[16px] sm:text-lg leading-loose text-slate-100">«{FINALE_QUOTE}»</p>
        <p className="mt-6 text-slate-300 text-sm">{studentName ? 'الطالب' : 'المشارك'}</p>
        <p className="font-display text-2xl text-amber-300">{studentName ?? 'صقر الكيمياء'}</p>
        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="rounded-2xl border hairline bg-slate-950/40 p-4"><p className="font-display text-4xl text-amber-300">{sum.points}</p><p className="text-sm text-slate-200">مجموع النقاط</p></div>
          <div className="rounded-2xl border hairline bg-slate-950/40 p-4"><p className="font-display text-4xl text-amber-300">{sum.correct}</p><p className="text-sm text-slate-200">إجابات صحيحة</p></div>
        </div>
        <ul className="mt-5 text-right space-y-2" aria-label="نتائج الألعاب">
          {GAMES.map((g, i) => {
            const r = data.results[g.id];
            return (
              <li key={g.id} className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-2.5 ${r ? 'border-amber-400/50 text-white' : 'border-white/10 text-slate-400'}`}>
                <span>{r ? '✓' : '○'} {i + 1}. {g.title}</span><span className="text-sm">{r ? `${r.pts} نقطة` : 'لم تُلعب'}</span>
              </li>
            );
          })}
        </ul>
        {m && (
          <div className="mt-5 rounded-2xl border hairline bg-slate-950/40 p-4">
            <p className="text-sm text-slate-300">نتيجة دوري صقور الكيمياء</p>
            <p className="mt-1 font-display text-xl text-white">{m.a} <span className="text-amber-300" dir="ltr">{m.gb} - {m.ga}</span> {m.b}</p>
            <p className="text-sm text-amber-200">{m.ga === m.gb ? 'تعادل' : `الفائز: ${m.ga > m.gb ? m.a : m.b}`}</p>
          </div>
        )}
        <GoldBtn className="mt-7" onClick={onHub}>العودة إلى شاشة الألعاب</GoldBtn>
      </div>
    </section>
  );
};
