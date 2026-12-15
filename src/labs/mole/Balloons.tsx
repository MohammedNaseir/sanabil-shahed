/**
 * اقتنص الإجابة | فسّر: بالونات لامعة بظلال وانعكاسات وخيوط تطفو، يحمل أحدها التفسير الصحيح.
 * عند اختياره ينفجر وتظهر عبارة تشجيعية. محاولة واحدة لكل سؤال، وبلا أي مؤثرات صوتية.
 */
import React, { useEffect, useState } from 'react';
import { EXPLAIN_QUESTIONS, MOLE_GAMES } from './data';
import { MOLE_GAME_TASKS } from '../../content/moleTasks';
import { useSaved, type MoleApi } from './state';
import { Banner, CheerLine, GoldBtn, MoleShell, SoloResult, goldBurst, type NavProps } from './ui';
import { shuffle } from '../../engine/shared';
import { sounds } from '../../utils/audio';

const META = MOLE_GAMES[2];
const N = EXPLAIN_QUESTIONS.length;
const COLORS = [
  { light: '#9fc0ff', mid: '#3b6fd6', dark: '#152d70', ink: '#ffffff' },
  { light: '#fff2c4', mid: '#e0ac42', dark: '#8a5d12', ink: '#101a36' },
  { light: '#ff9fae', mid: '#d23c57', dark: '#701127', ink: '#ffffff' },
  { light: '#cbb8ff', mid: '#6c4fd0', dark: '#2b176e', ink: '#ffffff' },
];
const PRAISE = ['أحسنت! اقتنصتَ التفسير الصحيح.', 'رائع! تفسير كيميائي دقيق.', 'ممتاز يا صقر! أصبت الهدف.'];

/** order[i][k] = رقم الإجابة على البالون k في السؤال i (0 = الصحيحة). */
interface Save { order: number[][]; answers: Record<number, number>; i: number; end: boolean }

/** ترتيب عشوائي لا تتكرر فيه خانة الإجابة الصحيحة في سؤالين متتاليين. */
function makeOrder(): number[][] {
  let prev = -1;
  return EXPLAIN_QUESTIONS.map(() => {
    let o = shuffle([0, 1, 2]);
    while (o.indexOf(0) === prev) o = shuffle([0, 1, 2]);
    prev = o.indexOf(0);
    return o;
  });
}

const Balloon: React.FC<{ k: number; uid: string; text: string; state: 'idle' | 'pop' | 'right' | 'wrong' | 'dim'; onPick: () => void; color: number }> = ({ k, uid, text, state, onPick, color }) => {
  const c = COLORS[color % COLORS.length];
  return (
    <div className="relative flex flex-col items-center" style={{ animation: state === 'idle' ? `balloon-float ${3.6 + k * 0.5}s ease-in-out ${k * -1.1}s infinite` : undefined }}>
      <button type="button" disabled={state !== 'idle'} onClick={onPick} aria-label={text}
        className={`relative w-full max-w-[340px] min-h-[290px] sm:min-h-[340px] grid place-items-center transition-transform disabled:cursor-default ${state === 'idle' ? 'hover:scale-105 active:scale-95' : ''} ${state === 'pop' ? 'balloon-pop' : ''} ${state === 'wrong' ? 'mole-wobble' : ''} ${state === 'dim' ? 'opacity-45' : ''}`}>
        <svg viewBox="0 0 200 240" preserveAspectRatio="none" className="absolute inset-0 w-full h-full" aria-hidden="true" style={{ filter: 'drop-shadow(0 18px 14px rgba(0,0,0,0.45))' }}>
          <defs>
            <radialGradient id={`${uid}-${k}`} cx="0.34" cy="0.26" r="0.82">
              <stop offset="0" stopColor={c.light} /><stop offset="0.42" stopColor={c.mid} /><stop offset="1" stopColor={c.dark} />
            </radialGradient>
          </defs>
          <path d="M100 4 C158 4 198 48 196 108 C194 170 142 222 104 228 L96 228 C58 222 6 170 4 108 C2 48 42 4 100 4 Z" fill={`url(#${uid}-${k})`} />
          <path d="M94 227 L106 227 L112 238 Q100 234 88 238 Z" fill={c.dark} />
          <ellipse cx="54" cy="46" rx="22" ry="13" fill="#fff" opacity="0.55" transform="rotate(-38 54 46)" />
          <ellipse cx="34" cy="76" rx="6" ry="4" fill="#fff" opacity="0.6" transform="rotate(-60 34 76)" />
          <path d="M176 130 C168 168 142 198 116 212" stroke="#fff" strokeOpacity="0.3" strokeWidth="5" fill="none" strokeLinecap="round" />
          {(state === 'right' || state === 'pop') && <path d="M100 4 C158 4 198 48 196 108 C194 170 142 222 104 228 L96 228 C58 222 6 170 4 108 C2 48 42 4 100 4 Z" fill="none" stroke="#f6e2a8" strokeWidth="6" />}
          {state === 'wrong' && <path d="M100 4 C158 4 198 48 196 108 C194 170 142 222 104 228 L96 228 C58 222 6 170 4 108 C2 48 42 4 100 4 Z" fill="none" stroke="#ff6b81" strokeWidth="7" />}
        </svg>
        <span className="relative px-7 sm:px-8 py-10 text-[14px] sm:text-[15px] leading-[1.85] font-bold text-center" style={{ color: c.ink, textShadow: c.ink === '#ffffff' ? '0 1px 3px rgba(0,0,0,0.75)' : '0 1px 2px rgba(255,255,255,0.45)' }}>{text}</span>
      </button>
      <svg viewBox="0 0 40 70" className="w-10 h-16 -mt-1" aria-hidden="true"><path d="M20 0 C6 16 34 32 20 48 C12 58 22 64 20 70" stroke="#cfd9f5" strokeWidth="1.6" fill="none" /></svg>
      {state === 'pop' && (
        <span className="absolute inset-0 pointer-events-none" aria-hidden="true">
          {Array.from({ length: 14 }, (_, n) => <span key={n} className="mole-shard" style={{ background: n % 2 ? c.mid : c.light, ['--a' as string]: `${n * 26}deg` }} />)}
        </span>
      )}
    </div>
  );
};

export const Balloons: React.FC<NavProps & { api: MoleApi; onReset: () => void }> = ({ api, onHub, onExit, onReset }) => {
  const [s, setS] = useSaved<Save>(api, 'balloon', () => ({ order: makeOrder(), answers: {}, i: 0, end: false }),
    v => Array.isArray(v.order) && v.order.length === N && v.order.every(o => Array.isArray(o) && [0, 1, 2].every(x => o.includes(x))) && v.i >= 0 && v.i < N && !!v.answers);
  const [popping, setPopping] = useState(false);
  const [saved0] = useState(() => api.load('balloon'));
  useEffect(() => { if (!saved0) api.save('balloon', s); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // بلا مؤثرات صوتية: نكتم الصوت أثناء اللعبة ونستعيد تفضيل الطالب عند الخروج
  useEffect(() => {
    const prev = sounds.enabled;
    sounds.enabled = false;
    return () => { sounds.enabled = prev; };
  }, []);

  useEffect(() => {
    if (!popping) return;
    const t = setTimeout(() => setPopping(false), 650);
    return () => clearTimeout(t);
  }, [popping]);

  const item = EXPLAIN_QUESTIONS[s.i];
  const texts = [item.correct, ...item.wrong];
  const picked = s.answers[s.i];
  const answered = picked !== undefined;
  const correct = Object.values(s.answers).filter(v => v === 0).length;

  const choose = (opt: number) => {
    if (answered) return;
    api.award('balloon', String(s.i), opt === 0 ? MOLE_GAME_TASKS.balloon.max : 0);
    setS(v => ({ ...v, answers: { ...v.answers, [v.i]: opt } }));
    if (opt === 0) { setPopping(true); goldBurst(70); }
  };

  const next = () => setS(v => (v.i < N - 1 ? { ...v, i: v.i + 1 } : { ...v, end: true }));

  return (
    <MoleShell meta={META} points={api.pointsOf('balloon')} onHub={onHub} onExit={onExit} onReset={onReset} silent>
      {s.end ? (
        <SoloResult correct={correct} total={N} points={api.pointsOf('balloon')} onHub={onHub} onExit={onExit} onReplay={onReset} />
      ) : (
        <div className="max-w-6xl mx-auto">
          <div className="section-card rounded-3xl p-4 sm:p-6 text-center">
            <p className="text-sm text-amber-300">السؤال {s.i + 1} من {N} · الإجابات الصحيحة {correct}</p>
            <p className="mt-1 text-lg sm:text-2xl leading-[2] text-white"><b className="text-amber-300 font-display">فسّر:</b> {item.q}</p>
          </div>
          <div className="mt-5 grid md:grid-cols-3 gap-4 items-start" role="group" aria-label="البالونات" key={s.i}>
            {s.order[s.i].map((opt, k) => {
              const state = !answered ? 'idle' : opt === 0 ? (popping ? 'pop' : 'right') : opt === picked ? 'wrong' : 'dim';
              return <Balloon key={k} k={k} uid="mb" color={(s.i + k) % COLORS.length} text={texts[opt]} state={state} onPick={() => choose(opt)} />;
            })}
          </div>
          {answered && (
            <div className="mt-2 max-w-3xl mx-auto">
              <CheerLine key={s.i} ok={picked === 0} className="mb-3" />
              <Banner tone={picked === 0 ? 'ok' : 'no'} title={picked === 0 ? PRAISE[s.i % PRAISE.length] : 'ليس هذا هو التفسير الصحيح'}>
                <p><b className="text-amber-200">التفسير الصحيح:</b> {item.correct}</p>
              </Banner>
              <div className="mt-3 text-center"><GoldBtn onClick={next}>{s.i < N - 1 ? 'السؤال التالي' : 'عرض النتيجة النهائية'}</GoldBtn></div>
            </div>
          )}
        </div>
      )}
    </MoleShell>
  );
};
