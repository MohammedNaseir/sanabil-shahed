/**
 * اللعبة 2 — صندوق الأسرار: صندوقان غامضان لكل منهما مصطلح. تظهر التلميحات تدريجيًا،
 * ويكتب الطالب المصطلح أو يختاره من القائمة؛ وعند الصواب يُفتح الصندوق بحركة فعلية وتظهر المكافأة.
 * النقاط: 20 مع تلميح واحد، 15 مع اثنين، 10 مع ثلاثة. لا نقاط للخطأ، والمحاولة مفتوحة.
 */
import React, { useMemo, useState } from 'react';
import { BOX_ITEMS, GAMES, NO_PHRASES, OK_PHRASES, matchesBox } from './data';
import type { AtomicApi } from './state';
import { Banner, Choice, GOLD, GoldBtn, GameIntro, GameShell, QuietBtn, ResultCard, goldBurst } from './ui';
import { shuffle } from '../../engine/shared';
import { pick } from '../../engine/texts';
import { sounds } from '../../utils/audio';

const META = GAMES[1];
const ptsFor = (hints: number) => Math.max(10, 20 - 5 * (hints - 1));

const Crate: React.FC<{ open: boolean; label: string }> = ({ open, label }) => (
  <svg viewBox="0 0 200 170" className="w-full h-auto" role="img" aria-label={open ? `${label} مفتوح` : `${label} مغلق`}>
    <defs><radialGradient id={`bx-glow-${label}`}><stop offset="0" stopColor="#f6e2a8" stopOpacity="0.95" /><stop offset="1" stopColor="#ddb455" stopOpacity="0" /></radialGradient></defs>
    <g opacity={open ? 1 : 0} style={{ transition: 'opacity 0.7s 0.35s' }}>
      <circle cx="100" cy="70" r="68" fill={`url(#bx-glow-${label})`} />
      <path d="M100 26 L116 44 L100 70 L84 44 Z" fill="#6f9bf5" stroke="#fff" strokeWidth="2" />
      <path d="M62 66 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3z M140 54 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z" fill="#f6e2a8" />
    </g>
    <rect x="28" y="84" width="144" height="70" rx="8" fill="#1f3f99" stroke={GOLD} strokeWidth="4" />
    <path d="M28 108 H172 M28 132 H172" stroke="#0b1838" strokeOpacity="0.45" strokeWidth="3" />
    <rect x="88" y="92" width="24" height="28" rx="5" fill={GOLD} stroke="#a87d2c" strokeWidth="2" />
    {!open && <text x="100" y="140" textAnchor="middle" fontSize="42" fontWeight="800" fill="#f6e2a8" fontFamily="Cairo, sans-serif">؟</text>}
    <g style={{ transform: open ? 'rotate(-48deg)' : 'rotate(0deg)', transformOrigin: '28px 84px', transition: 'transform 0.9s cubic-bezier(0.3, 1.3, 0.5, 1)' }}>
      <path d="M28 84 V68 Q28 46 100 46 Q172 46 172 68 V84 Z" fill="#2a4fb0" stroke={GOLD} strokeWidth="4" strokeLinejoin="round" />
      <path d="M28 70 H172" stroke={GOLD} strokeWidth="3" />
    </g>
  </svg>
);

export const Box: React.FC<{ api: AtomicApi; onBack: () => void; onReset: () => void }> = ({ api, onBack, onReset }) => {
  const saved = api.data.results.box;
  const [phase, setPhase] = useState<'intro' | 'play' | 'result'>(saved ? 'result' : 'intro');
  const [done, setDone] = useState<Record<number, number>>({});
  const [active, setActive] = useState<number | null>(null);
  const [hints, setHints] = useState(1);
  const [text, setText] = useState('');
  const [wrongChips, setWrongChips] = useState<number[]>([]);
  const [msg, setMsg] = useState<{ tone: 'ok' | 'no'; text: string } | null>(null);

  const chipOrder = useMemo(() => shuffle([0, 1]), [active]); // eslint-disable-line react-hooks/exhaustive-deps
  const pts = saved ? saved.pts : Object.values(done).reduce((a, b) => a + b, 0);
  const item = active != null ? BOX_ITEMS[active] : null;

  const open = (k: number) => {
    sounds.click();
    setActive(k); setHints(1); setText(''); setWrongChips([]); setMsg(null);
  };

  const finish = (nextDone: Record<number, number>) => {
    if (Object.keys(nextDone).length === BOX_ITEMS.length) {
      api.setResult('box', { pts: Object.values(nextDone).reduce((a, b) => a + b, 0), correct: BOX_ITEMS.length, total: BOX_ITEMS.length });
    }
  };

  const success = () => {
    if (active == null || done[active] != null) return;
    const gained = ptsFor(hints);
    const nd = { ...done, [active]: gained };
    setDone(nd);
    sounds.correct(); sounds.vaultOpen(); goldBurst(70);
    setMsg({ tone: 'ok', text: `${pick(OK_PHRASES)} +${gained} نقطة` });
    finish(nd);
  };
  const fail = () => { sounds.wrong(); setMsg({ tone: 'no', text: pick(NO_PHRASES) }); };

  const submit = () => {
    if (!item || !text.trim() || active == null || done[active] != null) return;
    if (matchesBox(text, item)) success(); else fail();
  };
  const chip = (k: number) => {
    if (active == null || done[active] != null || wrongChips.includes(k)) return;
    if (k === active) success(); else { setWrongChips(w => [...w, k]); fail(); }
  };

  const allOpened = Object.keys(done).length === BOX_ITEMS.length;
  const solvedHere = active != null && done[active] != null;

  return (
    <GameShell meta={META} points={pts} onBack={onBack} onReset={onReset}>
      {phase === 'intro' && <GameIntro meta={META} icon="🎁" onStart={() => setPhase('play')} />}

      {phase === 'play' && (
        <div className="max-w-4xl mx-auto">
          <div className="grid grid-cols-2 gap-4 sm:gap-8 max-w-xl mx-auto">
            {BOX_ITEMS.map((b, k) => (
              <button key={k} type="button" onClick={() => open(k)} aria-pressed={active === k}
                className={`rounded-3xl p-3 border-2 transition-colors ${active === k ? 'border-amber-400 bg-amber-400/10' : done[k] != null ? 'border-amber-400/40' : 'border-white/15 hover:border-amber-400/60'}`}>
                <Crate open={done[k] != null} label={b.title} />
                <p className="mt-1 font-display text-lg text-white">{b.title}{done[k] != null ? ' ✓' : ''}</p>
              </button>
            ))}
          </div>

          {!item && <Banner tone="info" className="mt-5">اختر أحد الصندوقين لتبدأ التحدي.</Banner>}

          {item && active != null && (
            <div className="mt-5 section-card rounded-3xl p-5 sm:p-7 space-y-4 animate-in">
              <p className="text-[13px] text-amber-300">{item.title} — من أنا؟</p>
              <div className="space-y-2" aria-label="التلميحات">
                {item.hints.slice(0, hints).map((h, n) => (
                  <p key={n} className="rounded-xl border border-white/15 bg-slate-950/40 px-4 py-2.5 text-[16px] leading-loose text-white animate-in">
                    <b className="text-amber-300">التلميح {n + 1}: </b>{h}
                  </p>
                ))}
                {!solvedHere && hints < 3 && <QuietBtn onClick={() => { sounds.click(); setHints(h => h + 1); }}>💡 تلميح آخر (ينقص 5 نقاط)</QuietBtn>}
              </div>

              {!solvedHere && (
                <>
                  <form className="flex gap-3 flex-wrap" onSubmit={e => { e.preventDefault(); submit(); }}>
                    <input value={text} onChange={e => setText(e.target.value.slice(0, 40))} placeholder="اكتب المصطلح هنا…" aria-label="المصطلح"
                      className="flex-1 min-w-[180px] h-12 rounded-xl border border-white/25 bg-slate-950/60 px-4 text-lg text-white focus:outline-none focus:border-amber-400" />
                    <GoldBtn type="submit" disabled={!text.trim()}>تحقق</GoldBtn>
                  </form>
                  <div>
                    <p className="text-[13px] text-slate-300 mb-2">أو اختر المصطلح:</p>
                    <div className="grid sm:grid-cols-2 gap-2.5">
                      {chipOrder.map(k => (
                        <Choice key={k} onClick={() => chip(k)} disabled={wrongChips.includes(k)} state={wrongChips.includes(k) ? 'wrong' : 'idle'}>{BOX_ITEMS[k].term}</Choice>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {msg && <Banner tone={msg.tone}>{msg.text}</Banner>}

              {solvedHere && (
                <div className="rounded-2xl border-2 border-amber-400/70 bg-amber-400/10 p-5 animate-in" style={{ boxShadow: '0 0 26px rgba(221,180,85,0.25)' }}>
                  <p className="text-[13px] text-amber-300">🗂️ مكافأة الصندوق</p>
                  <p className="mt-1 font-display text-3xl text-amber-300">{item.term}</p>
                  <p className="mt-2 text-[16px] sm:text-lg leading-loose text-white">{item.def}</p>
                  <p className="mt-2 text-sm text-amber-200">+{done[active]} نقطة</p>
                </div>
              )}
            </div>
          )}

          {allOpened && (
            <div className="mt-5 text-center">
              <GoldBtn onClick={() => setPhase('result')}>عرض النتيجة</GoldBtn>
            </div>
          )}
        </div>
      )}

      {phase === 'result' && <ResultCard title="فتحتَ الصندوقين!" pts={pts} correct={saved?.correct ?? Object.keys(done).length} total={BOX_ITEMS.length} onBack={onBack} />}
    </GameShell>
  );
};
