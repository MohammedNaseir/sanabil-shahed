/**
 * اللعبة 5 — دوري صقور الكيمياء: مباراة كرة طائرة بين فريقين، ثلاث جولات وستة أسئلة تتناوب بين الفريقين.
 * الإجابة الصحيحة: يقفز اللاعب ويضرب الكرة فتعبر الشبكة ويستقبلها لاعب الفريق المنافس، وتُسجَّل نقطة.
 * الإجابة الخاطئة: تضرب الكرة الشبكة وتسقط في ملعب الفريق نفسه، ولا نقطة، وينتقل الدور للفريق الآخر.
 */
import React, { useState } from 'react';
import { DRAW_PHRASE, GAMES, MATCH_BONUS, NO_PHRASES, OK_PHRASES, VOLLEY_QUESTIONS, WIN_PHRASE } from './data';
import type { AtomicApi } from './state';
import { Banner, Choice, GOLD, GoldBtn, GameIntro, GameShell, QuietBtn, Txt, goldBurst } from './ui';
import { shuffle } from '../../engine/shared';
import { pick } from '../../engine/texts';
import { sounds } from '../../utils/audio';
import { useSafeTimeouts } from '../../utils/draft';

const META = GAMES[4];
const LETTERS = ['أ', 'ب', 'ج', 'د'];
const TEAM = ['#ddb455', '#6f9bf5'] as const;
const ANIM_MS = 1750;
const ROUNDS = 3;

// مواضع: الفريق الأول (0) على اليمين، والثاني (1) على اليسار
const SIDE = [{ player: 640, hand: 600 }, { player: 160, hand: 200 }] as const;
const GROUND = 292;

interface BallAnim { key: number; x0: number; x1: number; ymid: number; y1: number; miss: boolean }

const Player: React.FC<{ x: number; color: string; name: string; jump: boolean; dig: boolean }> = ({ x, color, name, jump, dig }) => (
  <g transform={`translate(${x} 0)`}>
    <text x="0" y="118" textAnchor="middle" fontSize="19" fontWeight="800" fill={color} fontFamily="Cairo, sans-serif" style={{ paintOrder: 'stroke' }} stroke="#050d24" strokeWidth="5">{name.length > 14 ? `${name.slice(0, 13)}…` : name}</text>
    <g className={jump ? 'volley-jump' : dig ? 'volley-dig' : ''} style={{ transformBox: 'fill-box', transformOrigin: 'center bottom' }}>
      <ellipse cx="0" cy={GROUND + 6} rx="30" ry="7" fill="#000" opacity="0.28" />
      <path d={`M-14 ${GROUND - 70} L-20 ${GROUND} M14 ${GROUND - 70} L20 ${GROUND}`} stroke="#0b1838" strokeWidth="9" strokeLinecap="round" />
      <rect x="-22" y={GROUND - 128} width="44" height="64" rx="14" fill={color} stroke="#0b1838" strokeWidth="3" />
      <path d={`M-22 ${GROUND - 112} L-40 ${GROUND - ((jump || dig) ? 150 : 96)} M22 ${GROUND - 112} L40 ${GROUND - ((jump || dig) ? 150 : 96)}`} stroke={color} strokeWidth="9" strokeLinecap="round" />
      <circle cx="0" cy={GROUND - 148} r="17" fill="#f1d8b7" stroke="#0b1838" strokeWidth="3" />
      <path d={`M-17 ${GROUND - 152} Q0 ${GROUND - 176} 17 ${GROUND - 152}`} fill="#0b1838" />
      <text x="0" y={GROUND - 92} textAnchor="middle" fontSize="18" fontWeight="800" fill="#0b1838">🦅</text>
    </g>
  </g>
);

const Court: React.FC<{ names: [string, string]; jumper: 0 | 1 | null; digger: 0 | 1 | null; ball: BallAnim | null; restX: number }> = ({ names, jumper, digger, ball, restX }) => (
  <svg viewBox="0 0 800 340" className="w-full h-auto rounded-3xl border hairline" role="img" aria-label="ملعب الكرة الطائرة">
    <defs>
      <linearGradient id="vb-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0f2f7a" /><stop offset="1" stopColor="#0a1a44" /></linearGradient>
      <linearGradient id="vb-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#070f2b" /><stop offset="1" stopColor="#10234f" /></linearGradient>
    </defs>
    <rect width="800" height="340" fill="url(#vb-wall)" />
    {/* جمهور */}
    <g opacity="0.85">
      {Array.from({ length: 34 }, (_, i) => (
        <g key={i} className="crowd-bob" style={{ animationDelay: `${(i % 7) * 0.2}s` }}>
          <circle cx={12 + i * 23.5} cy={26 + (i % 3) * 7} r="7" fill={i % 3 === 0 ? '#ddb455' : i % 3 === 1 ? '#6f9bf5' : '#cfd9f5'} opacity="0.55" />
        </g>
      ))}
    </g>
    {/* أرضية الملعب */}
    <path d="M40 150 H760 L800 340 H0 Z" fill="url(#vb-floor)" />
    <path d="M70 160 H730 L770 320 H30 Z" fill="none" stroke="#fff" strokeOpacity="0.8" strokeWidth="3" />
    <path d="M400 160 V320 M48 238 H752" stroke="#fff" strokeOpacity="0.55" strokeWidth="2" />
    {/* الشبكة */}
    <g>
      <rect x="394" y="108" width="12" height="206" rx="4" fill="#cfd9f5" />
      <path d="M200 140 H600" stroke="#fff" strokeWidth="5" />
      <rect x="200" y="140" width="400" height="92" fill="none" stroke="#fff" strokeOpacity="0.6" strokeWidth="1.5" />
      {Array.from({ length: 15 }, (_, i) => <path key={`h${i}`} d={`M200 ${140 + i * 6.3} H600`} stroke="#fff" strokeOpacity="0.28" strokeWidth="1" />)}
      {Array.from({ length: 33 }, (_, i) => <path key={`v${i}`} d={`M${200 + i * 12.5} 140 V232`} stroke="#fff" strokeOpacity="0.28" strokeWidth="1" />)}
      <rect x="196" y="108" width="8" height="206" rx="3" fill="#a9b6d8" />
      <rect x="596" y="108" width="8" height="206" rx="3" fill="#a9b6d8" />
      <path d="M200 140 H600" stroke={GOLD} strokeWidth="3" />
    </g>
    {/* اللاعبان */}
    <Player x={SIDE[1].player} color={TEAM[1]} name={names[1]} jump={jumper === 1} dig={digger === 1} />
    <Player x={SIDE[0].player} color={TEAM[0]} name={names[0]} jump={jumper === 0} dig={digger === 0} />
    {/* الكرة */}
    {ball ? (
      <g key={ball.key} className="vb-ball-x" style={{ ['--x0' as string]: `${ball.x0}px`, ['--x1' as string]: `${ball.x1}px` } as React.CSSProperties}>
        <g className={ball.miss ? 'vb-ball-y-miss' : 'vb-ball-y'} style={{ ['--y0' as string]: '190px', ['--ymid' as string]: `${ball.ymid}px`, ['--y1' as string]: `${ball.y1}px` } as React.CSSProperties}>
          <circle r="15" fill="#fff" stroke="#0b1838" strokeWidth="2.5" />
          <path d="M-15 0 Q0 -9 15 0 M-15 0 Q0 9 15 0 M0 -15 Q8 0 0 15" fill="none" stroke="#6f9bf5" strokeWidth="2.2" />
        </g>
      </g>
    ) : (
      <g transform={`translate(${restX} 190)`}>
        <circle r="15" fill="#fff" stroke="#0b1838" strokeWidth="2.5" />
        <path d="M-15 0 Q0 -9 15 0 M-15 0 Q0 9 15 0 M0 -15 Q8 0 0 15" fill="none" stroke="#6f9bf5" strokeWidth="2.2" />
      </g>
    )}
  </svg>
);

type Phase = 'setup' | 'ask' | 'anim' | 'result' | 'roundEnd' | 'final';

export const Volley: React.FC<{ api: AtomicApi; onBack: () => void; onReset: () => void }> = ({ api, onBack, onReset }) => {
  const saved = api.data.results.volley;
  const savedMatch = api.data.match;
  const later = useSafeTimeouts();
  const [introDone, setIntroDone] = useState(Boolean(saved));
  const [phase, setPhase] = useState<Phase>(saved && savedMatch ? 'final' : 'setup');
  const [names, setNames] = useState<[string, string]>(saved && savedMatch ? [savedMatch.a, savedMatch.b] : ['', '']);
  const [qi, setQi] = useState(0);
  const [score, setScore] = useState<[number, number]>(saved && savedMatch ? [savedMatch.ga, savedMatch.gb] : [0, 0]);
  const [roundStart, setRoundStart] = useState<[number, number]>([0, 0]);
  const [order, setOrder] = useState<number[]>([]);
  const [chosen, setChosen] = useState<number | null>(null);
  const [ball, setBall] = useState<BallAnim | null>(null);
  const [jumper, setJumper] = useState<0 | 1 | null>(null);
  const [digger, setDigger] = useState<0 | 1 | null>(null);
  const [fb, setFb] = useState<{ ok: boolean; text: string } | null>(null);
  const [restX, setRestX] = useState<number>(SIDE[0].hand);

  const q = VOLLEY_QUESTIONS[qi];
  const turn = (qi % 2) as 0 | 1;
  const nm = (t: 0 | 1) => names[t].trim() || (t === 0 ? 'الفريق الأول' : 'الفريق الثاني');
  const shown: [string, string] = [nm(0), nm(1)];
  const validNames = names[0].trim() !== '' && names[1].trim() !== '' && names[0].trim() !== names[1].trim();

  const startQuestion = (i: number) => {
    setQi(i);
    setOrder(shuffle([0, 1, 2, 3]));
    setChosen(null); setFb(null); setBall(null); setJumper(null); setDigger(null);
    setRestX(SIDE[(i % 2) as 0 | 1].hand);
    setPhase('ask');
  };

  const begin = () => {
    sounds.whistle();
    setScore([0, 0]); setRoundStart([0, 0]);
    startQuestion(0);
  };

  const answer = (di: number) => {
    if (phase !== 'ask') return;
    const ok = order[di] === q.a;
    const hitter = turn;
    const other = (1 - hitter) as 0 | 1;
    setChosen(di);
    setPhase('anim');
    setJumper(hitter);
    sounds.click();
    setBall({
      key: Date.now(),
      x0: SIDE[hitter].hand,
      x1: ok ? SIDE[other].hand + (other === 1 ? 10 : -10) : 400 + (hitter === 0 ? 34 : -34),
      ymid: ok ? 42 : 120,
      y1: ok ? 286 : 290,
      miss: !ok,
    });
    later(() => { setDigger(ok ? other : null); setJumper(null); }, 1150);
    later(() => {
      if (ok) {
        setScore(s => (hitter === 0 ? [s[0] + 1, s[1]] : [s[0], s[1] + 1]));
        sounds.correct(); sounds.applause(1.6); goldBurst(55);
      } else sounds.wrong();
      setFb({ ok, text: pick(ok ? OK_PHRASES : NO_PHRASES) });
      setPhase('result');
    }, ANIM_MS);
  };

  const afterResult = () => {
    sounds.click();
    if (qi % 2 === 1) { sounds.whistle(); setPhase('roundEnd'); return; }
    startQuestion(qi + 1);
  };

  const afterRound = () => {
    sounds.click();
    if (qi < VOLLEY_QUESTIONS.length - 1) { setRoundStart(score); startQuestion(qi + 1); return; }
    // نهاية المباراة
    const correct = score[0] + score[1];
    api.setResult('volley', { pts: MATCH_BONUS, correct, total: VOLLEY_QUESTIONS.length }, { a: nm(0), b: nm(1), ga: score[0], gb: score[1] });
    sounds.whistle();
    if (score[0] !== score[1]) { sounds.victory(); sounds.applause(3); goldBurst(100); }
    setPhase('final');
  };

  const winner = score[0] === score[1] ? null : score[0] > score[1] ? 0 : 1;
  const round = Math.floor(qi / 2);
  const playing = phase === 'ask' || phase === 'anim' || phase === 'result' || phase === 'roundEnd';

  return (
    <GameShell meta={META} points={saved ? saved.pts : 0} onBack={onBack} onReset={onReset}>
      {!introDone && <GameIntro meta={META} icon="🏐" onStart={() => setIntroDone(true)} />}

      {introDone && phase === 'setup' && (
        <div className="section-card rounded-3xl p-5 sm:p-7 max-w-3xl mx-auto animate-in">
          <h2 className="font-display text-2xl text-white">إعداد المباراة</h2>
          <p className="mt-1 text-[15px] leading-loose text-slate-200">أدخل اسم كل فريق ليبدأ عرض الملعب والمباراة.</p>
          <div className="mt-4 grid sm:grid-cols-2 gap-4">
            {([0, 1] as const).map(t => (
              <label key={t} className="block text-sm text-slate-200">
                اسم {t === 0 ? 'الفريق الأول' : 'الفريق الثاني'}
                <input value={names[t]} maxLength={20} placeholder={t === 0 ? 'مثال: صقور الذرة' : 'مثال: صقور النظائر'}
                  onChange={e => setNames(n => (t === 0 ? [e.target.value.slice(0, 20), n[1]] : [n[0], e.target.value.slice(0, 20)]))}
                  className="mt-1 w-full h-12 rounded-xl border bg-slate-950/60 px-4 text-white text-lg focus:outline-none focus:border-amber-400" style={{ borderColor: `${TEAM[t]}88` }} />
              </label>
            ))}
          </div>
          {names[0].trim() !== '' && names[0].trim() === names[1].trim() && <p className="mt-2 text-sm text-rose-300">اختر اسمين مختلفين.</p>}
          <GoldBtn className="mt-5" disabled={!validNames} onClick={begin}>🏐 ابدأ المباراة</GoldBtn>
        </div>
      )}

      {introDone && phase !== 'setup' && (
        <div className="max-w-5xl mx-auto">
          {/* لوحة النتيجة */}
          <div className="section-card rounded-3xl p-3 sm:p-4 mb-3 flex items-stretch justify-between gap-3" role="status" aria-live="polite">
            {([0, 1] as const).map(t => (
              <div key={t} className={`flex-1 min-w-0 text-center rounded-2xl p-2 border-2 transition-colors ${playing && turn === t && phase !== 'roundEnd' ? 'bg-white/5' : 'border-transparent'}`}
                style={playing && turn === t && phase !== 'roundEnd' ? { borderColor: TEAM[t] } : undefined}>
                <p className="font-display text-base sm:text-xl leading-tight break-words" style={{ color: TEAM[t] }}>{shown[t]}</p>
                <p className="font-display text-4xl sm:text-5xl text-white tabular-nums">{score[t]}</p>
              </div>
            ))}
          </div>
          {playing && (
            <p className="mb-2 text-center text-sm text-slate-200">
              الجولة {round + 1} من {ROUNDS}: <b className="text-amber-300">{q.roundTitle}</b> · السؤال {qi + 1} من {VOLLEY_QUESTIONS.length}
              {phase === 'ask' && <> · الدور على <b style={{ color: TEAM[turn] }}>{shown[turn]}</b></>}
            </p>
          )}

          {/* لوحة السؤال فوق الملعب */}
          {(phase === 'ask' || phase === 'anim' || phase === 'result') && (
            <div className="section-card rounded-3xl p-4 sm:p-5 mb-3 text-center animate-in">
              <p className="text-xl sm:text-2xl leading-[2] text-white">{q.q}</p>
            </div>
          )}

          <Court names={shown} jumper={jumper} digger={digger} ball={ball} restX={restX} />

          {/* لوحة الإجابة */}
          {(phase === 'ask' || phase === 'anim' || phase === 'result') && (
            <div className="mt-3 grid sm:grid-cols-2 gap-2.5" role="group" aria-label="لوحة الإجابة">
              {order.map((oi, di) => (
                <Choice key={di} letter={LETTERS[di]} onClick={() => answer(di)} disabled={phase !== 'ask'}
                  className="text-base sm:text-lg"
                  state={phase === 'ask' ? 'idle' : phase === 'anim' ? (di === chosen ? 'right' : 'dim') : oi === q.a ? 'right' : di === chosen ? 'wrong' : 'dim'}>
                  <Txt>{q.o[oi]}</Txt>
                </Choice>
              ))}
            </div>
          )}

          {phase === 'result' && fb && (
            <>
              <Banner tone={fb.ok ? 'ok' : 'no'} title={`${fb.text}${fb.ok ? ' +1 نقطة لفريقكم' : ' لا نقطة، والدور للفريق الآخر.'}`} className="mt-3">
                {!fb.ok && <p>الإجابة الصحيحة: <b className="text-amber-300">{LETTERS[order.indexOf(q.a)]}. <Txt>{q.o[q.a]}</Txt></b></p>}
                <p>{q.e}</p>
              </Banner>
              <GoldBtn className="mt-3" onClick={afterResult}>{qi % 2 === 1 ? 'نتيجة الجولة' : 'السؤال التالي'}</GoldBtn>
            </>
          )}

          {phase === 'roundEnd' && (
            <div className="mt-4 section-card rounded-3xl p-6 text-center animate-in" role="status">
              <p className="text-sm text-amber-300">انتهت الجولة {round + 1} · {q.roundTitle}</p>
              <p className="mt-2 font-display text-3xl text-white">
                {shown[0]} <span className="text-amber-300" dir="ltr">{score[1] - roundStart[1]} - {score[0] - roundStart[0]}</span> {shown[1]}
              </p>
              <p className="mt-1 text-slate-200">النتيجة الإجمالية: <span dir="ltr">{score[1]} - {score[0]}</span></p>
              <GoldBtn className="mt-4" onClick={afterRound}>{qi < VOLLEY_QUESTIONS.length - 1 ? `الجولة ${round + 2}` : 'إعلان النتيجة النهائية'}</GoldBtn>
            </div>
          )}

          {phase === 'final' && (
            <div className="mt-4 section-card rounded-[30px] p-6 sm:p-9 text-center animate-in" role="status">
              <p className="text-sm text-amber-300">صافرة النهاية</p>
              <p className="mt-2 font-display text-3xl sm:text-4xl text-white">{shown[0]} <span className="text-amber-300 tabular-nums" dir="ltr">{score[1]} - {score[0]}</span> {shown[1]}</p>
              {winner === null
                ? <p className="mt-4 font-display text-2xl text-amber-300">«{DRAW_PHRASE}»</p>
                : <>
                    <p className="mt-4 font-display text-3xl sm:text-4xl" style={{ color: TEAM[winner] }}>🏆 الفريق الفائز: {shown[winner]}</p>
                    <p className="mt-2 text-lg text-amber-200">«{WIN_PHRASE}»</p>
                  </>}
              <p className="mt-3 text-slate-200">أنجزتم المباراة: <b className="text-amber-300">+{MATCH_BONUS}</b> نقطة إنجاز.</p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <GoldBtn onClick={onBack}>العودة إلى شاشة الألعاب</GoldBtn>
                <QuietBtn onClick={onReset}>مباراة جديدة</QuietBtn>
              </div>
            </div>
          )}
        </div>
      )}
    </GameShell>
  );
};
