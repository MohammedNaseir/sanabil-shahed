/**
 * مختبر المول والكتلة المولية: الصفحة الرئيسية (العنوان والعبارة والصقر الكيميائي وبطاقات الألعاب الست)
 * وتوجيه الألعاب (#/mole/…). التنقل حر، وتقدّم كل لعبة محفوظ حتى يُطلب «إعادة اللعبة».
 */
import React from 'react';
import { ArrowRight, Check } from 'lucide-react';
import type { MoleStage } from '../../utils/routing';
import { SanabilLogo } from '../../components/home/SanabilLogo';
import { MOLE_GAMES, MOLE_PHRASE, MOLE_PLATFORM, MOLE_TEACHER, MOLE_TITLE, type MoleGameId } from './data';
import { useMoleState } from './state';
import { Wheel } from './Wheel';
import { Boxes } from './Boxes';
import { Balloons } from './Balloons';
import { Match } from './Match';
import { LooksMole } from './LooksMole';
import { Rope } from './Rope';
import { ChemFalcon, GameArt, LabWall } from './art';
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
      <header className="relative rounded-[30px] overflow-hidden border hairline text-center px-4 py-6 sm:py-8">
        <LabWall />
        <div className="relative stagger">
          <div className="flex items-end justify-center gap-4 sm:gap-8">
            <SanabilLogo size="sm" />
            <ChemFalcon className="w-32 sm:w-44 h-auto falcon-idle" />
          </div>
          <p className="mt-2 text-sm text-amber-300">{MOLE_PLATFORM}</p>
          <h1 className="mt-1 font-display text-3xl sm:text-5xl text-white">{MOLE_TITLE}</h1>
          <p className="mt-3 font-display text-lg sm:text-2xl text-amber-200">«{MOLE_PHRASE}»</p>
          <p className="mt-2 text-[15px] text-slate-100">{MOLE_TEACHER}</p>
          <p className="mt-4 inline-flex gold-pill rounded-2xl h-10 px-4 items-center gap-2 text-sm text-white">
            أنجزتَ <b className="text-amber-300 font-display text-lg">{api.doneCount}</b> من 6 · <b className="text-amber-300 font-display text-lg">{api.total}</b> نقطة
          </p>
        </div>
      </header>

      <div className="mt-6 grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 stagger">
        {MOLE_GAMES.map((g, i) => (
          <article key={g.id} className="section-card rounded-[26px] p-5 flex flex-col">
            <span className="absolute top-3 left-3 w-8 h-8 rounded-full bg-amber-400 text-slate-950 font-display grid place-items-center text-sm">{i + 1}</span>
            <div className="h-28 rounded-2xl bg-slate-950/50 border hairline p-1.5"><GameArt id={g.id} /></div>
            <h2 className="mt-3 font-display text-xl text-white leading-snug">{g.title}</h2>
            <p className="text-[13px] text-amber-300">{g.badge}</p>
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
