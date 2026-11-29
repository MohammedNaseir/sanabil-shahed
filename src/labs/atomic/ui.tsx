/**
 * مكونات مشتركة لألعاب «محطة الكتلة الذرية»: إطار اللعبة (رجوع، كتم الأصوات، النقاط، إعادة اللعبة مع تأكيد)
 * وشاشة بداية اللعبة بتعليماتها. تعيد استخدام مكونات المختبرات السابقة دون تعديلها.
 */
import React, { useState } from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { useDialog } from '../../utils/useDialog';
import { sounds } from '../../utils/audio';
import { GoldBtn, QuietBtn } from '../mass/ui';
import { SoundToggle } from '../ratio/ui';
import { RESET_QUESTION, type GameMeta } from './data';

export { Banner, Choice, GOLD, GoldBtn, QuietBtn, Txt, goldBurst } from '../mass/ui';

export const ConfirmReset: React.FC<{ onYes: () => void; onNo: () => void }> = ({ onYes, onNo }) => {
  const { dialogProps, titleId } = useDialog(onNo);
  return (
    <div className="fixed inset-0 z-[80] grid place-items-center p-5 bg-slate-950/75 backdrop-blur-sm" dir="rtl">
      <div {...dialogProps} className="section-card w-full max-w-md rounded-3xl p-6 text-center focus:outline-none">
        <p className="text-3xl" aria-hidden="true">🔄</p>
        <h2 id={titleId} className="mt-2 font-display text-xl sm:text-2xl leading-loose text-white">{RESET_QUESTION}</h2>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <button type="button" autoFocus onClick={onYes} className="h-12 px-6 rounded-2xl bg-rose-500 hover:bg-rose-400 text-white font-bold">نعم، أعد اللعبة</button>
          <QuietBtn className="h-12 px-6" onClick={onNo}>متابعة اللعب</QuietBtn>
        </div>
      </div>
    </div>
  );
};

/** إطار اللعبة: يبقى زر «إعادة اللعبة من البداية» ثابتًا أثناء اللعب وبعد انتهائها. */
export const GameShell: React.FC<{
  meta: GameMeta;
  points: number;
  onBack: () => void;
  onReset: () => void;
  children: React.ReactNode;
}> = ({ meta, points, onBack, onReset, children }) => {
  const [ask, setAsk] = useState(false);
  return (
    <div className="py-2 sm:py-6">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <button type="button" onClick={() => { sounds.click(); onBack(); }} className="gold-pill inline-flex items-center gap-2 h-10 px-4 rounded-2xl text-sm text-white hover:text-amber-200 transition-colors">
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
          شاشة الألعاب
        </button>
        <div className="flex items-center gap-2">
          <SoundToggle />
          <span className="gold-pill rounded-2xl h-10 px-4 inline-flex items-center gap-2 text-sm text-white" aria-live="polite">
            <span className="text-amber-300 font-display text-lg leading-none">{points}</span> نقطة
          </span>
        </div>
      </div>
      <header className="mt-5 text-center">
        <h1 className="font-display text-3xl sm:text-5xl text-white">{meta.title}</h1>
        <p className="mt-2 text-[15px] text-amber-200">{meta.tag}</p>
      </header>
      <div className="mt-5">{children}</div>
      <div className="mt-8 flex justify-center">
        <button
          type="button"
          onClick={() => { sounds.click(); setAsk(true); }}
          className="inline-flex items-center gap-2 h-11 px-5 rounded-2xl border border-rose-400/50 text-rose-200 hover:bg-rose-500/10 text-sm transition-colors"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          إعادة اللعبة من البداية
        </button>
      </div>
      {ask && <ConfirmReset onYes={() => { setAsk(false); onReset(); }} onNo={() => setAsk(false)} />}
    </div>
  );
};

/** شاشة بداية اللعبة: تعليمات قصيرة وزر البدء. */
export const GameIntro: React.FC<{ meta: GameMeta; onStart: () => void; icon: string }> = ({ meta, onStart, icon }) => (
  <div className="section-card rounded-3xl p-6 sm:p-9 max-w-2xl mx-auto text-center animate-in">
    <p className="text-5xl" aria-hidden="true">{icon}</p>
    <h2 className="mt-3 font-display text-2xl sm:text-3xl text-white">كيف تلعب؟</h2>
    <p className="mt-3 text-[16px] sm:text-lg leading-loose text-slate-100">{meta.how}</p>
    <GoldBtn className="mt-6 h-14 px-10 text-lg" onClick={onStart}>ابدأ اللعبة</GoldBtn>
  </div>
);

/** بطاقة نتيجة نهاية اللعبة. */
export const ResultCard: React.FC<{ title: string; pts: number; correct: number; total: number; onBack: () => void }> = ({ title, pts, correct, total, onBack }) => (
  <div className="section-card rounded-3xl p-6 sm:p-8 text-center max-w-2xl mx-auto animate-in" role="status">
    <p className="font-display text-3xl text-amber-300">🏁 {title}</p>
    <p className="mt-3 text-lg text-white">أجبتَ بشكل صحيح عن {correct} من {total}</p>
    <p className="mt-1 text-lg text-white">نقاطك في هذه اللعبة: <b className="font-display text-3xl text-amber-300">{pts}</b></p>
    <GoldBtn className="mt-5" onClick={onBack}>العودة إلى شاشة الألعاب</GoldBtn>
  </div>
);
