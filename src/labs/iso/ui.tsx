/**
 * مكونات مختبر النظائر المشتركة: إطار اللعبة (القائمة الرئيسية، الانتقال لألعاب أخرى، كتم الصوت، النقاط، إعادة اللعب)،
 * وشاشة النتيجة. التنقل حر بين الألعاب الأربع دون أي ترتيب إجباري.
 */
import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronDown, Check, RotateCcw } from 'lucide-react';
import { sounds } from '../../utils/audio';
import { GoldBtn, QuietBtn } from '../mass/ui';
import { SoundToggle } from '../ratio/ui';
import { ConfirmReset } from '../atomic/ui';
import { GAMES, DONE_PHRASES, type GameId, type GameMeta } from './data';
import { pick } from '../../engine/texts';

export { Banner, Choice, GOLD, GoldBtn, QuietBtn, Txt, goldBurst } from '../mass/ui';
export { SoundToggle } from '../ratio/ui';

export const GameShell: React.FC<{
  meta: GameMeta;
  points: number;
  done: Partial<Record<GameId, unknown>>;
  onHub: () => void;
  onGo: (g: GameId) => void;
  onReset: () => void;
  /** بلا أصوات: يُخفى زر الصوت (لعبة الإطلالة). */
  silent?: boolean;
  children: React.ReactNode;
}> = ({ meta, points, done, onHub, onGo, onReset, silent, children }) => {
  const [menu, setMenu] = useState(false);
  const [ask, setAsk] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menu) return;
    const off = (e: MouseEvent) => { if (box.current && !box.current.contains(e.target as Node)) setMenu(false); };
    document.addEventListener('mousedown', off);
    return () => document.removeEventListener('mousedown', off);
  }, [menu]);

  return (
    <div className="py-2 sm:py-5">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2 flex-wrap">
          <button type="button" onClick={() => { sounds.click(); onHub(); }} className="gold-pill inline-flex items-center gap-2 h-10 px-4 rounded-2xl text-sm text-white hover:text-amber-200 transition-colors">
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
            القائمة الرئيسية للمختبر
          </button>
          <div className="relative" ref={box}>
            <button type="button" aria-expanded={menu} onClick={() => { sounds.click(); setMenu(m => !m); }} className="gold-pill inline-flex items-center gap-2 h-10 px-4 rounded-2xl text-sm text-white hover:text-amber-200 transition-colors">
              ألعاب أخرى <ChevronDown className="w-4 h-4" aria-hidden="true" />
            </button>
            {menu && (
              <ul className="absolute z-30 mt-2 right-0 min-w-[240px] rounded-2xl border hairline bg-slate-900 shadow-2xl p-2 animate-in" role="menu">
                {GAMES.filter(g => g.id !== meta.id).map(g => (
                  <li key={g.id} role="none">
                    <button type="button" role="menuitem" onClick={() => { sounds.click(); setMenu(false); onGo(g.id); }}
                      className="w-full flex items-center justify-between gap-3 text-right rounded-xl px-3 py-2.5 text-white hover:bg-white/10">
                      <span>{g.title}</span>
                      {done[g.id] ? <Check className="w-4 h-4 text-amber-300" aria-label="أُنجزت" /> : null}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          {!silent && <SoundToggle />}
          <span className="gold-pill rounded-2xl h-10 px-4 inline-flex items-center gap-2 text-sm text-white" aria-live="polite">
            <span className="text-amber-300 font-display text-lg leading-none">{points}</span> نقطة
          </span>
        </div>
      </div>
      <header className="mt-4 text-center">
        <h1 className="font-display text-3xl sm:text-5xl text-white">{meta.title}</h1>
        <p className="mt-2 inline-block px-4 py-1 rounded-full border border-amber-400/50 bg-amber-400/10 text-[14px] text-amber-200">{meta.badge}</p>
      </header>
      <div className="mt-5">{children}</div>
      <div className="mt-8 flex justify-center">
        <button type="button" onClick={() => { sounds.click(); setAsk(true); }}
          className="inline-flex items-center gap-2 h-11 px-5 rounded-2xl border border-rose-400/50 text-rose-200 hover:bg-rose-500/10 text-sm transition-colors">
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          إعادة اللعب
        </button>
      </div>
      {ask && <ConfirmReset onYes={() => { setAsk(false); onReset(); }} onNo={() => setAsk(false)} />}
    </div>
  );
};

/** شاشة نتيجة نهاية اللعبة. */
export const ResultCard: React.FC<{
  title: string; pts: number; correct: number; total: number;
  onHub: () => void; onReplay: () => void; onNext?: () => void; nextLabel?: string;
}> = ({ title, pts, correct, total, onHub, onReplay, onNext, nextLabel }) => {
  const [line] = useState(() => pick(DONE_PHRASES));
  return (
    <div className="section-card rounded-3xl p-6 sm:p-8 text-center max-w-2xl mx-auto animate-in" role="status">
      <p className="font-display text-3xl text-amber-300">🏁 {title}</p>
      <p className="mt-2 text-[17px] text-amber-100">{line}</p>
      <p className="mt-3 text-lg text-white">الإجابات الصحيحة: <b className="text-amber-300 font-display text-2xl">{correct}</b> من {total}</p>
      <p className="mt-1 text-lg text-white">نقاطك في هذه اللعبة: <b className="font-display text-3xl text-amber-300">{pts}</b></p>
      <div className="mt-5 flex flex-wrap justify-center gap-3">
        <GoldBtn onClick={onHub}>القائمة الرئيسية للمختبر</GoldBtn>
        {onNext && <QuietBtn onClick={onNext}>{nextLabel ?? 'لعبة أخرى'}</QuietBtn>}
        <QuietBtn onClick={onReplay}><RotateCcw className="w-4 h-4" aria-hidden="true" /> إعادة اللعب</QuietBtn>
      </div>
    </div>
  );
};
