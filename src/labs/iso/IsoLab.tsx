/**
 * مختبر النظائر ومطياف الكتلة | مختبر الأسئلة — الشاشة الرئيسية (الشعار والصقر والعبارة وبطاقات الألعاب الأربع)
 * وتوجيه الألعاب. التنقل حر بين الألعاب (#/isotopes/…) بلا ترتيب إجباري، ونتائج الألعاب المكتملة محفوظة.
 */
import React from 'react';
import { ArrowRight, Check } from 'lucide-react';
import type { IsoStage } from '../../utils/routing';
import { SanabilLogo } from '../../components/home/SanabilLogo';
import { GAMES, HUB_SUB, HUB_TITLE, type GameId } from './data';
import { useIsoState } from './state';
import { Balloons } from './Balloons';
import { Boxes } from './Boxes';
import { Clock } from './Clock';
import { Football } from './Football';
import { Looks } from './Looks';
import { GOLD, GoldBtn, QuietBtn, SoundToggle } from './ui';
import { sounds } from '../../utils/audio';

/** بطاقة الأيقونة الفنية لكل لعبة. */
const Art: React.FC<{ id: GameId }> = ({ id }) => (
  <svg viewBox="0 0 120 90" className="w-full h-full" aria-hidden="true" fill="none">
    {id === 'clock' && (
      <g>
        <circle cx="60" cy="45" r="36" fill="#13265a" stroke={GOLD} strokeWidth="4" />
        {['H', 'He', 'Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne', 'Na', 'Mg'].map((s, i) => {
          const a = ((i + 1) * 30 * Math.PI) / 180;
          return <text key={s} x={60 + 26 * Math.sin(a)} y={45 - 26 * Math.cos(a) + 3} textAnchor="middle" fontSize="8" fontWeight="800" fill="#cfd9f5" fontFamily="Cairo, sans-serif">{s}</text>;
        })}
        <path d="M60 45 L60 22" stroke="#f6e2a8" strokeWidth="3" strokeLinecap="round" /><path d="M60 45 L76 52" stroke={GOLD} strokeWidth="4" strokeLinecap="round" />
        <circle cx="60" cy="45" r="3.5" fill={GOLD} />
      </g>
    )}
    {id === 'box' && (
      <g>
        <rect x="26" y="40" width="68" height="40" rx="6" fill="#1f3f99" stroke={GOLD} strokeWidth="4" />
        <rect x="54" y="46" width="12" height="14" rx="3" fill={GOLD} />
        <path d="M26 40 L38 16 H82 L94 40" fill="#2a4fb0" stroke={GOLD} strokeWidth="4" strokeLinejoin="round" transform="rotate(-14 26 40)" />
        <text x="60" y="26" textAnchor="middle" fontSize="22" fontWeight="800" fill="#f6e2a8" fontFamily="Cairo, sans-serif">؟</text>
      </g>
    )}
    {id === 'balloon' && (
      <g>
        {[[38, 38, '#4a7be6'], [66, 30, '#ddb455'], [88, 44, '#d9495f']].map(([x, y, c], i) => (
          <g key={i}><ellipse cx={x as number} cy={y as number} rx="15" ry="19" fill={c as string} stroke="#0b1838" strokeWidth="2" /><path d={`M${x} ${(y as number) + 19} q-4 14 2 26`} stroke="#cfd9f5" strokeWidth="1.5" /></g>
        ))}
        <circle cx="30" cy="76" r="8" fill="#e9c49c" /><path d="M24 70 Q30 62 36 70" fill="#2a1a10" />
      </g>
    )}
    {id === 'looks' && (
      <g>
        <rect x="0" y="0" width="120" height="90" rx="10" fill="#13265a" />
        <path d="M60 12 C40 12 34 30 36 44 C34 60 28 70 30 80 L90 80 C92 70 86 60 84 44 C86 30 80 12 60 12 Z" fill="#f4f7ff" stroke="#c3cfee" strokeWidth="2" />
        <ellipse cx="60" cy="36" rx="12" ry="15" fill="#f1d3b3" />
        <rect x="47" y="32" width="26" height="11" rx="5" fill="#cfe6ff" fillOpacity="0.6" stroke="#ddb455" strokeWidth="2.2" />
        <path d="M36 58 L30 86 H90 L84 58 Z" fill="#ffffff" stroke="#c3cfee" strokeWidth="1.5" opacity="0.9" />
      </g>
    )}
    {id === 'match' && (
      <g>
        <rect x="8" y="20" width="104" height="58" rx="8" fill="#2f7a3c" stroke="#f7fbff" strokeWidth="2.5" />
        <path d="M60 20 V78" stroke="#f7fbff" strokeWidth="2" /><circle cx="60" cy="49" r="10" stroke="#f7fbff" strokeWidth="2" />
        <path d="M8 36 H22 V62 H8 M112 36 H98 V62 H112" stroke="#f7fbff" strokeWidth="2" />
        <circle cx="60" cy="49" r="5" fill="#fff" stroke="#0b1838" strokeWidth="1.5" />
      </g>
    )}
  </svg>
);

export const IsoLab: React.FC<{
  scope: string;
  studentName: string | null;
  stage: IsoStage;
  onStage: (s: IsoStage) => void;
  onExit: () => void;
}> = ({ scope, stage, onStage, onExit }) => {
  const api = useIsoState(scope);
  const { data, summary: sum, resets } = api;
  const go = (id: GameId) => onStage(id);
  const hub = () => onStage('hub');

  if (stage !== 'hub') {
    const common = { api, onHub: hub, onGo: go, onReset: () => api.resetGame(stage as GameId) };
    return (
      <React.Fragment key={`${stage}-${resets[stage as GameId]}`}>
        {stage === 'clock' && <Clock {...common} />}
        {stage === 'box' && <Boxes {...common} />}
        {stage === 'balloon' && <Balloons {...common} />}
        {stage === 'match' && <Football {...common} />}
        {stage === 'looks' && <Looks {...common} />}
      </React.Fragment>
    );
  }

  return (
    <div className="py-2 sm:py-6">
      <header className="text-center stagger">
        <div className="flex items-center justify-center gap-4 sm:gap-6">
          <SanabilLogo size="sm" />
          <img src="/falcon_transparent.webp" alt="صقر الكيمياء" className="w-24 sm:w-32 h-auto drop-shadow-xl falcon-idle" />
        </div>
        <p className="mt-3 text-[13px] text-amber-300">مختبر الأسئلة</p>
        <h1 className="mt-1 font-display text-3xl sm:text-5xl text-white">مختبر النظائر ومطياف الكتلة</h1>
        <p className="mt-4 mx-auto max-w-3xl font-display text-xl sm:text-3xl leading-[1.8] text-white">«{HUB_TITLE}»</p>
        <p className="mt-3 text-[16px] sm:text-xl text-amber-200">«{HUB_SUB}»</p>
        <div className="mt-4 flex items-center justify-center gap-3">
          <SoundToggle />
          <span className="gold-pill rounded-2xl h-10 px-4 inline-flex items-center gap-2 text-sm text-white">أنجزتَ <b className="text-amber-300 font-display text-lg">{sum.doneN}</b> من 5 · <b className="text-amber-300 font-display text-lg">{sum.points}</b> نقطة</span>
        </div>
      </header>

      <div className="mt-6 grid sm:grid-cols-2 gap-4 sm:gap-5 max-w-5xl mx-auto stagger">
        {GAMES.map((g, i) => {
          const r = data.results[g.id];
          return (
            <article key={g.id} className={`section-card rounded-[26px] p-5 flex flex-col relative ${i === GAMES.length - 1 && GAMES.length % 2 === 1 ? 'sm:col-span-2 sm:w-[calc(50%-0.625rem)] sm:justify-self-center' : ''}`}>
              <span className="absolute top-4 left-4 w-8 h-8 rounded-full bg-amber-400 text-slate-950 font-display grid place-items-center text-sm">{i + 1}</span>
              <div className="flex items-center gap-4">
                <div className="w-24 h-20 shrink-0 rounded-2xl bg-slate-950/50 border hairline p-1.5"><Art id={g.id} /></div>
                <div className="min-w-0">
                  <h2 className="font-display text-2xl text-white leading-tight">{g.title}</h2>
                  <p className="text-[13px] text-amber-300">{g.badge}</p>
                </div>
              </div>
              <p className="mt-3 text-[15px] leading-loose text-slate-200">{g.line}</p>
              <div className="mt-auto pt-4 flex items-center justify-between gap-3">
                <span className={`text-[13px] ${r ? 'text-amber-300' : 'text-slate-300'}`}>
                  {r ? <><Check className="inline w-4 h-4 -mt-0.5" aria-hidden="true" /> {g.id === 'match' || g.id === 'looks' ? 'أُنجزت' : `${r.pts} نقطة`}</> : 'لم تُلعب بعد'}
                </span>
                <GoldBtn onClick={() => { sounds.click(); go(g.id); }} className="h-11 px-5 text-sm">{r ? 'العب مجددًا' : 'ادخل اللعبة'}</GoldBtn>
              </div>
            </article>
          );
        })}
      </div>

      <div className="mt-8 flex justify-center">
        <QuietBtn onClick={onExit}><ArrowRight className="w-4 h-4" aria-hidden="true" /> العودة إلى مختبرات الأسئلة</QuietBtn>
      </div>
    </div>
  );
};
