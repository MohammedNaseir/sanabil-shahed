/**
 * مختبر المول والكتلة المولية: الصفحة الرئيسية (العنوان والعبارة والصقر الكيميائي وبطاقات الألعاب الست)
 * وتوجيه الألعاب (#/mole/…). التنقل حر، وتقدّم كل لعبة محفوظ حتى يُطلب «إعادة اللعبة».
 */
import React from 'react';
import { ArrowRight, Check } from 'lucide-react';
import type { MoleStage } from '../../utils/routing';
import { SanabilLogo } from '../../components/home/SanabilLogo';
import { MOLE_GAMES, MOLE_MOTTO, MOLE_PHRASE, MOLE_PLATFORM, MOLE_TEACHER_NAME, MOLE_TITLE, MOLE_WELCOME, type MoleGameId } from './data';
import { useMoleState } from './state';
import { Wheel } from './Wheel';
import { Boxes } from './Boxes';
import { Balloons } from './Balloons';
import { Match } from './Match';
import { LooksMole } from './LooksMole';
import { Rope } from './Rope';
import { ChemFalcon, GameArt, MoleHeroBg } from './art';
import { GoldBtn, QuietBtn, type NavProps } from './ui';
import { sounds } from '../../utils/audio';

const VIEWS: Record<MoleGameId, React.FC<NavProps & { api: ReturnType<typeof useMoleState>; onReset: () => void }>> = {
  wheel: Wheel, box: Boxes, balloon: Balloons, match: Match, looks: LooksMole, rope: Rope,
};

export const MoleLab: React.FC<{
  scope: string;
  stage: MoleStage;
  onStage: (s: MoleStage) => void;
  onExit: () => void;
}> = ({ scope, stage, onStage, onExit }) => {
  const api = useMoleState(scope);

  if (stage !== 'hub') {
    const View = VIEWS[stage];
    return <View key={`${stage}-${api.resets[stage] ?? 0}`} api={api} onHub={() => onStage('hub')} onExit={onExit} onReset={() => api.reset(stage)} />;
  }

  return (
    <div className="py-2 sm:py-6">
      <header className="relative rounded-[32px] overflow-hidden border border-amber-400/25 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.9)]">
        <MoleHeroBg />
        <div className="relative grid grid-cols-[minmax(0,1fr)_108px] sm:grid-cols-[minmax(0,1fr)_210px] lg:grid-cols-[minmax(0,1fr)_280px] gap-x-3 sm:gap-x-8 gap-y-4 px-4 sm:px-10 pt-5 pb-6 sm:pt-7 sm:pb-9">
          {/* العنوان والعبارة (يمينًا) */}
          <div className="col-start-1 row-start-1 self-center text-right animate-in">
            <p className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-amber-400/40 bg-slate-950/40 px-3 py-1 text-[11px] sm:text-sm text-amber-200">⚗️ مختبرات الأسئلة · الصف العاشر</p>
            <h1 className="mt-2 font-display text-[26px] leading-tight sm:text-5xl lg:text-6xl text-white" style={{ textShadow: '0 4px 24px rgba(47,111,214,0.55)' }}>{MOLE_TITLE}</h1>
            <div className="mt-2 h-1 w-24 sm:w-40 rounded-full bg-gradient-to-l from-amber-300 via-amber-500 to-transparent" aria-hidden="true" />
            <p className="mt-2 font-display text-base sm:text-2xl leading-relaxed text-amber-200">«{MOLE_PHRASE}»</p>
          </div>
          {/* الصقر الكيميائي (يسارًا) */}
          <div className="col-start-2 row-start-1 sm:row-span-2 self-center relative">
            <div className="absolute inset-[8%] rounded-full bg-[radial-gradient(circle,rgba(111,155,245,0.45),transparent_68%)] blur-md" aria-hidden="true" />
            <ChemFalcon className="relative w-full h-auto falcon-idle drop-shadow-[0_18px_30px_rgba(0,0,0,0.6)]" />
          </div>
          {/* الترحيب والشعار والإعداد والتقدّم */}
          <div className="col-span-2 sm:col-span-1 col-start-1 row-start-2 text-right">
            <p className="rounded-2xl border border-[#6f9bf5]/35 bg-slate-950/60 backdrop-blur-sm px-4 py-3 text-[15px] sm:text-lg leading-loose text-white">🦅 {MOLE_WELCOME}</p>
            <div className="mt-4 flex items-center gap-3 sm:gap-4">
              <SanabilLogo size="lg" className="!w-[74px] !h-[82px] sm:!w-[96px] sm:!h-[106px] !p-2.5 !rounded-[20px]" />
              <div className="min-w-0">
                <p className="text-sm sm:text-base text-amber-300">{MOLE_PLATFORM}</p>
                <p className="mt-0.5 font-display text-lg sm:text-2xl text-white leading-snug">إعداد وإشراف: <span className="text-amber-300 text-xl sm:text-3xl">{MOLE_TEACHER_NAME}</span></p>
              </div>
            </div>
            <div className="mt-4 rounded-2xl border border-amber-400/30 bg-slate-950/80 px-4 py-3" role="group" aria-label="تقدّمك في المختبر">
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm sm:text-base text-white">
                <span>أنجزتَ <b className="text-amber-300 font-display text-xl">{api.doneCount}</b> من 6 تحديات</span>
                <span><b className="text-amber-300 font-display text-xl">{api.total}</b> نقطة</span>
              </div>
              <div className="mt-2 h-2.5 rounded-full bg-white/10 overflow-hidden" role="progressbar" aria-valuemin={0} aria-valuemax={6} aria-valuenow={api.doneCount}>
                <div className="h-full rounded-full bg-gradient-to-l from-amber-300 to-amber-500 transition-all duration-700" style={{ width: `${(api.doneCount / 6) * 100}%` }} />
              </div>
            </div>
          </div>
        </div>
      </header>

      <p className="mt-5 mx-auto max-w-3xl text-center rounded-2xl border border-amber-400/35 bg-amber-400/10 px-4 py-3 font-display text-base sm:text-xl leading-relaxed text-amber-100">✦ {MOLE_MOTTO} ✦</p>

      <div className="mt-6 grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 stagger">
        {MOLE_GAMES.map((g, i) => (
          <article key={g.id} className="section-card rounded-[26px] p-5 flex flex-col">
            <span className="absolute top-3 left-3 w-8 h-8 rounded-full bg-amber-400 text-slate-950 font-display grid place-items-center text-sm">{i + 1}</span>
            <div className="h-28 rounded-2xl bg-slate-950/50 border hairline p-1.5"><GameArt id={g.id} /></div>
            <h2 className="mt-3 font-display text-xl text-white leading-snug">{g.title}</h2>
            <p className="mt-1.5 rounded-xl border-r-4 border-amber-400 bg-amber-400/10 px-3 py-1.5 font-display text-[15px] leading-relaxed text-amber-100">{g.hook}</p>
            <p className="mt-1.5 text-[13px] text-amber-300">{g.badge}</p>
            <p className="mt-2 text-[15px] leading-loose text-slate-200">{g.line}</p>
            <div className="mt-auto pt-4 flex items-center justify-between gap-3">
              <span className={`text-[13px] ${api.isDone(g.id) ? 'text-amber-300' : 'text-slate-300'}`}>
                {api.isDone(g.id) ? <><Check className="inline w-4 h-4 -mt-0.5" aria-hidden="true" /> أُنجزت · {api.pointsOf(g.id)} نقطة</> : api.load(g.id) ? 'قيد اللعب' : 'لم تُلعب بعد'}
              </span>
              <GoldBtn onClick={() => onStage(g.id)} className="h-11 px-5 text-sm">ادخل اللعبة</GoldBtn>
            </div>
          </article>
        ))}
      </div>

      <div className="mt-8 flex justify-center">
        <QuietBtn onClick={() => { sounds.click(); onExit(); }}><ArrowRight className="w-4 h-4" aria-hidden="true" /> العودة إلى قائمة المختبرات</QuietBtn>
      </div>
    </div>
  );
};
