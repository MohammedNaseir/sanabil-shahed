/**
 * اللعبة 3 — رتّب وأنقذ الموقف: تُبنى إجابة التعليل الكاملة من قطع مبعثرة بالسحب والإفلات
 * (أو بالضغط وأزرار التقديم/التأخير). يتحقق النظام من اكتمال الإجابة وترتيبها.
 * النقاط: 20 من المحاولة الأولى، 10 بعدها. المحاولات مفتوحة.
 */
import React, { useMemo, useState } from 'react';
import { GAMES, NO_PHRASES, OK_PHRASES, ORDER_ITEMS } from './data';
import type { AtomicApi } from './state';
import { Banner, GoldBtn, GameIntro, GameShell, QuietBtn, ResultCard, goldBurst } from './ui';
import { shuffle } from '../../engine/shared';
import { pick } from '../../engine/texts';
import { sounds } from '../../utils/audio';

const META = GAMES[2];

const Round: React.FC<{ idx: number; onSolved: (pts: number) => void; onNext: () => void; last: boolean }> = ({ idx, onSolved, onNext, last }) => {
  const item = ORDER_ITEMS[idx];
  const n = item.chunks.length;
  const start = useMemo(() => {
    let o = shuffle(item.chunks.map((_, k) => k));
    while (o.every((v, k) => v === k)) o = shuffle(o);
    return o;
  }, [item]);
  const [placed, setPlaced] = useState<number[]>([]);
  const [attempts, setAttempts] = useState(0);
  const [verdict, setVerdict] = useState<boolean[] | null>(null);
  const [msg, setMsg] = useState<{ tone: 'ok' | 'no'; text: string } | null>(null);
  const [solved, setSolved] = useState(false);
  const [gained, setGained] = useState(0);
  const pool = start.filter(id => !placed.includes(id));

  const clearFeedback = () => { setVerdict(null); setMsg(null); };
  const addAt = (id: number, at?: number) => {
    if (solved) return;
    setPlaced(p => {
      const rest = p.filter(x => x !== id);
      const pos = at == null ? rest.length : Math.max(0, Math.min(at, rest.length));
      return [...rest.slice(0, pos), id, ...rest.slice(pos)];
    });
    clearFeedback();
  };
  const remove = (id: number) => { if (!solved) { setPlaced(p => p.filter(x => x !== id)); clearFeedback(); } };
  const move = (id: number, d: -1 | 1) => {
    if (solved) return;
    setPlaced(p => {
      const i = p.indexOf(id);
      const j = i + d;
      if (i < 0 || j < 0 || j >= p.length) return p;
      const c = [...p];
      [c[i], c[j]] = [c[j], c[i]];
      return c;
    });
    clearFeedback();
  };

  const readId = (e: React.DragEvent) => {
    const d = Number(e.dataTransfer.getData('text/plain'));
    return Number.isInteger(d) && d >= 0 && d < n ? d : null;
  };

  const check = () => {
    if (placed.length !== n || solved) return;
    const v = placed.map((id, k) => id === k);
    if (v.every(Boolean)) {
      const pts = attempts === 0 ? 20 : 10;
      setSolved(true); setGained(pts); setVerdict(v);
      sounds.correct(); goldBurst(70);
      setMsg({ tone: 'ok', text: `${pick(OK_PHRASES)} +${pts} نقطة` });
      onSolved(pts);
    } else {
      setAttempts(a => a + 1); setVerdict(v);
      sounds.wrong();
      setMsg({ tone: 'no', text: `${pick(NO_PHRASES)} القطع بالإطار الأحمر ليست في موضعها.` });
    }
  };

  const chipCls = 'rounded-xl border px-3 py-2 text-[15px] sm:text-[17px] leading-relaxed select-none';

  return (
    <div className="space-y-4">
      <div className="section-card rounded-3xl p-5 sm:p-6">
        <p className="text-[13px] text-amber-300">المهمة {idx + 1} من {ORDER_ITEMS.length}</p>
        <h3 className="mt-2 text-xl sm:text-2xl leading-[2] text-white">{item.q}</h3>
      </div>

      <section aria-label="منطقة بناء الإجابة" className="rounded-3xl border-2 border-dashed border-amber-400/50 bg-slate-950/40 p-4 min-h-[120px]"
        onDragOver={e => { if (!solved) e.preventDefault(); }}
        onDrop={e => { e.preventDefault(); const id = readId(e); if (id != null) addAt(id); }}>
        <p className="text-[12px] text-amber-300 mb-2">إجابتك (اسحب القطع إلى هنا أو اضغطها)</p>
        {placed.length === 0 && <p className="text-slate-400 text-sm py-4 text-center">لم تضع أي قطعة بعد.</p>}
        <ol className="flex flex-wrap gap-2">
          {placed.map((id, k) => (
            <li key={id}
              draggable={!solved}
              onDragStart={e => { e.dataTransfer.setData('text/plain', String(id)); e.dataTransfer.effectAllowed = 'move'; }}
              onDragOver={e => { if (!solved) { e.preventDefault(); e.stopPropagation(); } }}
              onDrop={e => { e.preventDefault(); e.stopPropagation(); const d = readId(e); if (d != null) addAt(d, k); }}
              className={`${chipCls} flex items-center gap-1.5 ${solved ? 'border-amber-400 bg-amber-400/15 text-amber-50' : verdict ? (verdict[k] ? 'border-amber-400/80 bg-amber-400/10 text-white' : 'border-rose-400 bg-rose-500/15 text-rose-100') : 'border-white/25 bg-slate-900/70 text-white cursor-grab'}`}>
              <span className="text-[11px] text-amber-300 font-bold">{k + 1}</span>
              <button type="button" className="text-left" onClick={() => remove(id)} disabled={solved} aria-label={`إرجاع القطعة: ${item.chunks[id]}`}>
                <span dir="rtl">{item.chunks[id]}</span>
              </button>
              {!solved && (
                <span className="flex flex-col -my-1">
                  <button type="button" onClick={() => move(id, -1)} className="text-[11px] leading-none text-slate-300 hover:text-amber-300 px-1" aria-label="قدّم القطعة">▶</button>
                  <button type="button" onClick={() => move(id, 1)} className="text-[11px] leading-none text-slate-300 hover:text-amber-300 px-1" aria-label="أخّر القطعة">◀</button>
                </span>
              )}
            </li>
          ))}
        </ol>
      </section>

      {!solved && (
        <section aria-label="القطع المبعثرة" className="rounded-3xl border hairline bg-slate-900/40 p-4"
          onDragOver={e => e.preventDefault()}
          onDrop={e => { e.preventDefault(); const id = readId(e); if (id != null) remove(id); }}>
          <p className="text-[12px] text-slate-300 mb-2">القطع المبعثرة</p>
          <div className="flex flex-wrap gap-2">
            {pool.map(id => (
              <button key={id} type="button" draggable
                onDragStart={e => { e.dataTransfer.setData('text/plain', String(id)); e.dataTransfer.effectAllowed = 'move'; }}
                onClick={() => { sounds.click(); addAt(id); }}
                className={`${chipCls} border-white/25 bg-slate-900/70 text-white hover:border-amber-400/70 cursor-grab`}>
                <span dir="rtl">{item.chunks[id]}</span>
              </button>
            ))}
            {pool.length === 0 && <p className="text-slate-400 text-sm">وضعتَ كل القطع. اضغط «تحقق».</p>}
          </div>
        </section>
      )}

      {msg && <Banner tone={msg.tone}>{msg.text}</Banner>}

      {solved && (
        <div className="rounded-2xl border-2 border-amber-400/70 bg-amber-400/10 p-5 animate-in" style={{ boxShadow: '0 0 24px rgba(221,180,85,0.22)' }}>
          <p className="font-display text-xl text-amber-300">✅ الإجابة العلمية الكاملة (+{gained})</p>
          <p className="mt-2 text-[16px] sm:text-xl leading-[2] text-white">{item.full}</p>
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        {!solved && <GoldBtn onClick={check} disabled={placed.length !== n}>تحقق</GoldBtn>}
        {!solved && placed.length > 0 && <QuietBtn onClick={() => { setPlaced([]); clearFeedback(); }}>إفراغ المنطقة</QuietBtn>}
        {solved && <GoldBtn onClick={onNext}>{last ? 'عرض النتيجة' : 'المهمة التالية'}</GoldBtn>}
      </div>
    </div>
  );
};

export const Order: React.FC<{ api: AtomicApi; onBack: () => void; onReset: () => void }> = ({ api, onBack, onReset }) => {
  const saved = api.data.results.order;
  const [phase, setPhase] = useState<'intro' | 'play' | 'result'>(saved ? 'result' : 'intro');
  const [idx, setIdx] = useState(0);
  const [pts, setPts] = useState(saved?.pts ?? 0);
  const [per, setPer] = useState<number[]>([]);

  return (
    <GameShell meta={META} points={pts} onBack={onBack} onReset={onReset}>
      {phase === 'intro' && <GameIntro meta={META} icon="🧩" onStart={() => setPhase('play')} />}
      {phase === 'play' && (
        <div className="max-w-4xl mx-auto">
          <Round key={idx} idx={idx} last={idx === ORDER_ITEMS.length - 1}
            onSolved={p => { setPts(x => x + p); setPer(a => { const n = [...a]; n[idx] = p; return n; }); }}
            onNext={() => {
              if (idx < ORDER_ITEMS.length - 1) { setIdx(idx + 1); return; }
              api.commit('order', Object.fromEntries(ORDER_ITEMS.map((_, k) => [String(k), per[k] ?? 0])));
              setPhase('result');
            }} />
        </div>
      )}
      {phase === 'result' && <ResultCard title="أنقذتَ المواقف الثلاثة!" pts={pts} correct={saved?.correct ?? ORDER_ITEMS.length} total={ORDER_ITEMS.length} onBack={onBack} />}
    </GameShell>
  );
};
