/**
 * مشهد شدّ الحبل داخل مختبر كيميائي: أرضية بمنظور وخط منتصف ومنطقتا فوز، وحبل مجدول بشريط في منتصفه،
 * وطالبة (يسارًا، بجلباب طويل ووشاح) وطالب (يمينًا) يمسكان الحبل بكلتا اليدين. كل ما في المشهد مشتق من
 * موضع العلامة pos (بالخطوات: موجب نحو الطالب) وشدّة السحب effort؛ لا عشوائية في الحركة.
 */
import React, { memo } from 'react';

export const STEP_PX = 74;
export const ZONE_STEPS = 2;
const W = 1000;
const FLOOR = 430;
const ROPE_Y = 298;
const GOLD = '#ddb455';

const LabBackdrop = memo(function LabBackdrop() {
  return (
    <g>
      <defs>
        <linearGradient id="rp-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#060d29" /><stop offset="1" stopColor="#17316c" /></linearGradient>
        <linearGradient id="rp-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1a2f66" /><stop offset="1" stopColor="#0a1533" /></linearGradient>
        <radialGradient id="rp-lamp"><stop offset="0" stopColor="#fff6dc" stopOpacity="0.95" /><stop offset="1" stopColor="#fff6dc" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width={W} height="540" fill="url(#rp-wall)" />
      {[110, 370, 630, 890].map(x => (
        <g key={x} opacity="0.55">
          <path d={`M${x - 80} 210 V100 Q${x} 20 ${x + 80} 100 V210 Z`} fill="#0b1c4d" stroke="#5d7fd0" strokeWidth="3" />
          <path d={`M${x} 46 V210 M${x - 80} 130 H${x + 80}`} stroke="#5d7fd0" strokeWidth="2" />
        </g>
      ))}
      {/* رفوف الزجاجيات */}
      {[228, 290].map((y, row) => (
        <g key={y}>
          <rect x="0" y={y} width={W} height="6" fill="#8d6722" />
          {Array.from({ length: 17 }, (_, i) => {
            const x = 26 + i * 60 + row * 24;
            const c = ['#6f9bf5', '#ddb455', '#d9495f', '#9b8cf0'][(i + row) % 4];
            return i % 3 === 2
              ? <g key={i} opacity="0.7"><rect x={x - 7} y={y - 30} width="14" height="30" rx="5" fill={c} fillOpacity="0.45" stroke="#cfd9f5" strokeWidth="1.5" /><rect x={x - 4} y={y - 36} width="8" height="7" fill="#cfd9f5" /></g>
              : <g key={i} opacity="0.7"><path d={`M${x - 5} ${y - 34} H${x + 5} V${y - 22} L${x + 16} ${y} H${x - 16} L${x - 5} ${y - 22} Z`} fill="none" stroke="#cfd9f5" strokeWidth="1.5" /><path d={`M${x - 11} ${y - 10} H${x + 11} L${x + 16} ${y} H${x - 16} Z`} fill={c} opacity="0.8" /></g>;
          })}
        </g>
      ))}
      {[200, 500, 800].map(x => (
        <g key={x}>
          <path d={`M${x} 0 V44`} stroke="#33406b" strokeWidth="4" />
          <path d={`M${x - 24} 60 Q${x} 30 ${x + 24} 60 Z`} fill="#c8962e" />
          <circle cx={x} cy="62" r="30" fill="url(#rp-lamp)" />
          <path d={`M${x - 20} 62 L${x - 130} ${FLOOR} H${x + 130} L${x + 20} 62 Z`} fill="#fff6dc" opacity="0.045" />
        </g>
      ))}
      {/* الأرضية */}
      <path d={`M0 356 H${W} V540 H0 Z`} fill="url(#rp-floor)" />
      {Array.from({ length: 13 }, (_, i) => <path key={i} d={`M${500 + (i - 6) * 70} 356 L${500 + (i - 6) * 150} 540`} stroke="#5d7fd0" strokeOpacity="0.22" strokeWidth="2" />)}
      {[380, 418, 470].map(y => <path key={y} d={`M0 ${y} H${W}`} stroke="#5d7fd0" strokeOpacity="0.18" strokeWidth="2" />)}
      <text x="500" y="526" textAnchor="middle" fontSize="13" fill={GOLD} opacity="0.6" fontFamily="Cairo, sans-serif">منصة سنابل التعليمية · أ. شهد نصير</text>
    </g>
  );
});

const Zones: React.FC<{ pos: number }> = ({ pos }) => {
  const zx = ZONE_STEPS * STEP_PX;
  const girlIn = pos <= -ZONE_STEPS + 0.02, boyIn = pos >= ZONE_STEPS - 0.02;
  return (
    <g fontFamily="Cairo, sans-serif" fontWeight="800">
      <path d={`M${500 - zx} 372 L${500 - zx - 44} 510 H20 L80 372 Z`} fill="#6f9bf5" opacity={girlIn ? 0.6 : 0.24} />
      <path d={`M${500 + zx} 372 L${500 + zx + 44} 510 H980 L920 372 Z`} fill={GOLD} opacity={boyIn ? 0.6 : 0.24} />
      <path d={`M${500 - zx} 372 L${500 - zx - 44} 510 M${500 + zx} 372 L${500 + zx + 44} 510`} stroke="#fff" strokeWidth="3" />
      <path d="M500 366 V514" stroke="#ff5d73" strokeWidth="5" strokeDasharray="14 9" />
      <text x="190" y="496" textAnchor="middle" fontSize="19" fill="#fff">منطقة فوز الطالبة</text>
      <text x="810" y="496" textAnchor="middle" fontSize="19" fill="#fff">منطقة فوز الطالب</text>
    </g>
  );
};

/** دوران نقطة بزاوية (درجات، مع عقارب الساعة على الشاشة). */
const turn = (x: number, y: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  return { x: x * Math.cos(a) - y * Math.sin(a), y: x * Math.sin(a) + y * Math.cos(a) };
};
const add = (a: { x: number; y: number }, b: { x: number; y: number }) => ({ x: a.x + b.x, y: a.y + b.y });

const HAND_Y = ROPE_Y - FLOOR;
/** موضعا اليدين على الحبل (الأمامية ثم الخلفية) نسبةً إلى القدمين، باتجاه المنتصف. */
const HANDS = [-80, -44] as const;
const INK = '#14213f';

export type Mood = 'strain' | 'focus' | 'happy' | 'worried';

/** ملامح الوجه (الرأس مركزه 0,0 ونصف قطره 30، والنظر نحو اليسار). */
const Face: React.FC<{ mood: Mood }> = ({ mood }) => (
  <g strokeLinecap="round" strokeLinejoin="round" fill="none">
    {/* الحاجبان */}
    <path stroke="#2a1a12" strokeWidth="3.6" d={{
      strain: 'M-27 -15 L-12 -9 M-5 -9 L9 -14',
      focus: 'M-27 -13 L-12 -11 M-5 -11 L9 -13',
      happy: 'M-27 -14 Q-19 -21 -11 -15 M-5 -15 Q2 -21 10 -14',
      worried: 'M-27 -10 L-12 -16 M-5 -16 L9 -10',
    }[mood]} />
    {/* العينان */}
    {mood === 'strain' && <path stroke="#2a1a12" strokeWidth="3.2" d="M-25 -5 L-16 -1 L-25 3 M7 -5 L-2 -1 L7 3" />}
    {mood === 'happy' && <path stroke="#2a1a12" strokeWidth="3.2" d="M-25 0 Q-19 -8 -13 0 M-5 0 Q1 -8 7 0" />}
    {(mood === 'focus' || mood === 'worried') && (
      <g>
        {[-19, 1].map(cx => (
          <g key={cx}>
            <ellipse cx={cx} cy="-1" rx={mood === 'worried' ? 5.6 : 4.6} ry={mood === 'worried' ? 6.8 : 5.6} fill="#fff" stroke="#2a1a12" strokeWidth="1.2" />
            <circle cx={cx - 1.6} cy="0" r={mood === 'worried' ? 2.6 : 3} fill="#1b130e" />
            <circle cx={cx - 2.6} cy="-1.6" r="1" fill="#fff" />
          </g>
        ))}
      </g>
    )}
    {/* الوجنتان */}
    <ellipse cx="-27" cy="9" rx="6" ry="3.6" fill="#ff7a7a" opacity={mood === 'strain' ? 0.6 : 0.35} />
    <ellipse cx="7" cy="9" rx="5" ry="3.2" fill="#ff7a7a" opacity={mood === 'strain' ? 0.6 : 0.35} />
    {/* الفم */}
    {mood === 'strain' && (
      <g>
        <rect x="-21" y="9" width="21" height="11" rx="4.5" fill="#fff" stroke="#2a1a12" strokeWidth="2.2" />
        <path d="M-21 14.5 H0 M-14 9 V20 M-7 9 V20" stroke="#2a1a12" strokeWidth="1.2" />
      </g>
    )}
    {mood === 'focus' && <path d="M-19 14 Q-11 11 -3 14" stroke="#2a1a12" strokeWidth="3" />}
    {mood === 'happy' && (
      <g>
        <path d="M-22 8 Q-11 27 1 8 Z" fill="#7a1f2b" stroke="#2a1a12" strokeWidth="2" />
        <ellipse cx="-10.5" cy="16" rx="5.5" ry="3" fill="#ff8a8a" />
        <path d="M-20 9 H-1" stroke="#fff" strokeWidth="3" />
      </g>
    )}
    {mood === 'worried' && <ellipse cx="-10" cy="14" rx="5" ry="6" fill="#5a1a22" stroke="#2a1a12" strokeWidth="1.6" />}
    {/* حبة عرق من الجهد */}
    {mood === 'strain' && <path d="M17 -26 Q23 -16 17 -12 Q11 -16 17 -26 Z" fill="#bfe3ff" stroke="#7fb2e0" strokeWidth="1.2" />}
  </g>
);

interface PullerProps {
  kind: 'boy' | 'girl';
  /** موضع القدمين على الأرض. */
  x: number;
  /** ميل الجسم إلى الخلف بالدرجات. */
  lean: number;
  /** ثني الركبتين 0..1. */
  bend: number;
  /** خطوة القدم الأمامية. */
  step: number;
  mood: Mood;
  celebrate: boolean;
  strainAnim: boolean;
}

/** شخصية الشد: تُرسم متجهة نحو اليسار (المنتصف للطالب) وتُعكس للطالبة. */
const Puller: React.FC<PullerProps> = ({ kind, x, lean, bend, step, mood, celebrate, strainAnim }) => {
  const girl = kind === 'girl';
  const id = kind;
  const hip = { x: 14 + lean * 0.55, y: -88 + bend * 18 };
  const sh = add(hip, turn(0, -76, lean));
  const head = add(hip, turn(2, -112, lean));
  const ff = { x: -52 - step, y: 0 }, fb = { x: 38 + step * 0.3, y: 0 };
  const kf = { x: (hip.x + ff.x) / 2 - 8 - 14 * bend, y: (hip.y + ff.y) / 2 - 8 };
  const kb = { x: (hip.x + fb.x) / 2 - 6 - 10 * bend, y: (hip.y + fb.y) / 2 - 2 };
  const fh = celebrate ? { x: sh.x - 18, y: sh.y - 74 } : { x: HANDS[0], y: HAND_Y };
  const bh = { x: HANDS[1], y: HAND_Y };
  const elbow = (h: { x: number; y: number }, up: boolean) => ({ x: (sh.x + h.x) / 2 + (up ? -14 : 4), y: (sh.y + h.y) / 2 + (up ? 0 : 16) });
  const skin = girl ? '#f3d2b0' : '#dba57a';
  const sleeve = girl ? `url(#${id}-robe)` : `url(#${id}-coat)`;
  const cuff = girl ? GOLD : '#2f6fd6';
  const arm = (h: { x: number; y: number }, back: boolean, up = false) => {
    const e = elbow(h, up);
    const d = `M${sh.x.toFixed(1)} ${sh.y.toFixed(1)} Q${e.x.toFixed(1)} ${e.y.toFixed(1)} ${h.x.toFixed(1)} ${h.y.toFixed(1)}`;
    return (
      <g opacity={back ? 0.92 : 1}>
        <path d={d} stroke={INK} strokeWidth={girl ? 27 : 23} strokeLinecap="round" fill="none" />
        <path d={d} stroke={sleeve} strokeWidth={girl ? 23 : 19} strokeLinecap="round" fill="none" />
        <circle cx={h.x + (up ? 0 : 7)} cy={h.y + (up ? 9 : 0)} r="10" fill={cuff} />
        <circle cx={h.x} cy={h.y} r="12" fill={`url(#${id}-skin)`} stroke={INK} strokeWidth="2" />
        {!up && <path d={`M${h.x - 6} ${h.y - 7} V${h.y + 7} M${h.x} ${h.y - 9} V${h.y + 8} M${h.x + 6} ${h.y - 7} V${h.y + 7}`} stroke={INK} strokeOpacity="0.35" strokeWidth="1.5" />}
      </g>
    );
  };
  const leg = (k: { x: number; y: number }, f: { x: number; y: number }, back: boolean) => (
    <g opacity={back ? 0.9 : 1}>
      <path d={`M${hip.x} ${hip.y} L${k.x} ${k.y} L${f.x + 6} ${f.y - 12}`} stroke={INK} strokeWidth="27" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={`M${hip.x} ${hip.y} L${k.x} ${k.y} L${f.x + 6} ${f.y - 12}`} stroke={back ? '#14275c' : '#1d3577'} strokeWidth="23" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={`M${hip.x - 4} ${hip.y - 4} L${k.x - 4} ${k.y - 3}`} stroke="#4a6ac0" strokeOpacity="0.5" strokeWidth="5" strokeLinecap="round" />
    </g>
  );
  const shoe = (f: { x: number; y: number }) => (
    <g>
      <path d={`M${f.x - 20} ${f.y - 4} Q${f.x - 20} ${f.y - 20} ${f.x} ${f.y - 20} Q${f.x + 18} ${f.y - 20} ${f.x + 18} ${f.y - 4} Z`} fill={GOLD} stroke={INK} strokeWidth="2.2" />
      <rect x={f.x - 21} y={f.y - 6} width="40" height="7" rx="3.5" fill="#fff" stroke={INK} strokeWidth="1.8" />
    </g>
  );
  return (
    <g transform={`translate(${x} ${FLOOR}) scale(${girl ? -1 : 1} 1)`}>
      <defs>
        <radialGradient id={`${id}-skin`} cx="35%" cy="30%" r="75%"><stop offset="0" stopColor="#ffe9d4" /><stop offset="1" stopColor={skin} /></radialGradient>
        <linearGradient id={`${id}-coat`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#cdd8f2" /></linearGradient>
        <linearGradient id={`${id}-robe`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#3b66d1" /><stop offset="1" stopColor="#1c3a8f" /></linearGradient>
        <radialGradient id={`${id}-scarf`} cx="35%" cy="30%" r="80%"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#d3dcf3" /></radialGradient>
      </defs>
      <ellipse cx={(ff.x + fb.x) / 2} cy="6" rx="88" ry="13" fill="#000" opacity="0.38" />
      <g className={celebrate ? 'celebrate-hop' : strainAnim ? 'rope-strain' : ''}>
        {arm(bh, true)}
        {!girl && leg(kb, fb, true)}
        {!girl && leg(kf, ff, false)}
        {shoe(fb)}
        {shoe(ff)}
        {girl && (
          /* الجلباب الواسع الطويل يغطي الساقين حتى الكعبين */
          <g>
            <path d={`M${add(hip, turn(-30, -6, lean)).x} ${add(hip, turn(-30, -6, lean)).y} Q${kf.x - 26} ${kf.y} ${ff.x - 16} -8 Q${(ff.x + fb.x) / 2} 4 ${fb.x + 24} -8 Q${kb.x + 30} ${kb.y} ${add(hip, turn(30, -6, lean)).x} ${add(hip, turn(30, -6, lean)).y} Z`}
              fill="url(#girl-robe)" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
            <path d={`M${ff.x - 12} -16 Q${(ff.x + fb.x) / 2} -4 ${fb.x + 20} -16`} stroke={GOLD} strokeWidth="5" fill="none" />
            <path d={`M${hip.x - 6} ${hip.y + 8} Q${kf.x - 4} ${kf.y + 20} ${ff.x + 12} -18 M${hip.x + 12} ${hip.y + 10} Q${kb.x + 10} ${kb.y + 14} ${fb.x} -18`} stroke="#14296b" strokeWidth="2.4" fill="none" opacity="0.7" />
          </g>
        )}
        {/* الجذع */}
        <g transform={`translate(${hip.x} ${hip.y}) rotate(${lean})`}>
          {girl ? (
            <g>
              <path d="M-30 6 Q-34 -40 -26 -74 Q0 -88 28 -74 Q34 -40 30 6 Z" fill="url(#girl-robe)" stroke={INK} strokeWidth="2.6" />
              <path d="M-2 -82 V4" stroke={GOLD} strokeWidth="4" />
            </g>
          ) : (
            <g>
              <path d="M-26 8 Q-30 -40 -24 -74 Q0 -86 26 -74 Q31 -40 28 8 Z" fill="url(#boy-coat)" stroke={INK} strokeWidth="2.6" />
              <path d="M-10 -80 L-2 -46 L8 -80 Z" fill="#2f6fd6" stroke={INK} strokeWidth="1.6" />
              <path d="M-24 -74 L-6 -54 L-14 -30 M24 -74 L6 -54 L14 -30" stroke="#b7c3e3" strokeWidth="2.4" fill="none" />
              <rect x="8" y="-30" width="15" height="17" rx="3" fill="#eef2fc" stroke="#b7c3e3" strokeWidth="1.6" />
              <path d="M12 -30 V-38 M18 -30 V-36" stroke={GOLD} strokeWidth="3" strokeLinecap="round" />
            </g>
          )}
        </g>
        {/* الرأس */}
        <g transform={`translate(${head.x} ${head.y}) rotate(${lean * 0.35})`}>
          {girl ? (
            <g>
              <path d="M2 -38 C-34 -38 -42 -4 -36 20 C-40 44 -18 60 8 60 C40 60 52 38 42 14 C48 -16 32 -38 2 -38 Z" fill="url(#girl-scarf)" stroke={INK} strokeWidth="2.6" />
              <ellipse cx="-8" cy="2" rx="25" ry="28" fill="url(#girl-skin)" stroke="#c9d3ee" strokeWidth="2" />
              <path d="M-34 -10 Q-8 -36 22 -12" stroke="#c9d3ee" strokeWidth="3" fill="none" />
              <g transform="translate(-6 -22)">
                <rect x="-20" y="-6" width="16" height="11" rx="5" fill="#bfe0ff" fillOpacity="0.7" stroke={GOLD} strokeWidth="2.2" />
                <rect x="0" y="-6" width="16" height="11" rx="5" fill="#bfe0ff" fillOpacity="0.7" stroke={GOLD} strokeWidth="2.2" />
              </g>
              <Face mood={mood} />
            </g>
          ) : (
            <g>
              <circle r="31" fill="url(#boy-skin)" stroke={INK} strokeWidth="2.4" />
              <ellipse cx="16" cy="3" rx="6" ry="8" fill="#c98f62" stroke={INK} strokeWidth="1.8" />
              <path d="M-30 -6 Q-34 -30 -16 -36 L-12 -46 L-2 -36 L6 -46 L12 -35 L22 -42 L22 -30 Q34 -22 30 0 Q24 -18 6 -22 Q-14 -24 -30 -6 Z" fill="#20150d" stroke={INK} strokeWidth="2" />
              <path d="M-14 -30 Q0 -36 14 -28" stroke="#5a3a22" strokeWidth="3" fill="none" />
              <g transform="translate(-4 -26)">
                <path d="M-24 0 H22" stroke={GOLD} strokeWidth="4" />
                <rect x="-22" y="-7" width="17" height="12" rx="5" fill="#bfe0ff" fillOpacity="0.75" stroke={GOLD} strokeWidth="2.2" />
                <rect x="-1" y="-7" width="17" height="12" rx="5" fill="#bfe0ff" fillOpacity="0.75" stroke={GOLD} strokeWidth="2.2" />
              </g>
              <Face mood={mood} />
            </g>
          )}
        </g>
        {arm(fh, false, celebrate)}
      </g>
    </g>
  );
};

/** الحبل: ألياف مجدولة؛ يرتخي قليلاً في السكون ويشتد عند السحب. */
const Rope: React.FC<{ girlX: number; boyX: number; marker: number; effort: number; winner: 0 | 1 | null }> = ({ girlX, boyX, marker, effort, winner }) => {
  const g2 = girlX - HANDS[1], g1 = winner === 1 ? g2 : girlX - HANDS[0]; // يدا الطالبة (معكوسة)
  const b2 = boyX + HANDS[1], b1 = winner === 0 ? b2 : boyX + HANDS[0];
  const sag = 20 * (1 - effort) + 2;
  const d = `M${girlX - 70} ${FLOOR - 6} Q${girlX - 26} ${ROPE_Y + 74} ${g2} ${ROPE_Y} L${g1} ${ROPE_Y} Q${(g1 + marker) / 2} ${ROPE_Y + sag} ${marker} ${ROPE_Y + sag * 0.55} Q${(marker + b1) / 2} ${ROPE_Y + sag} ${b1} ${ROPE_Y} L${b2} ${ROPE_Y} Q${boyX + 26} ${ROPE_Y + 74} ${boyX + 70} ${FLOOR - 6}`;
  const my = ROPE_Y + sag * 0.55;
  return (
    <g fill="none" strokeLinecap="round">
      <path d={d} stroke="#3c2708" strokeWidth="17" />
      <path d={d} stroke="#c1914d" strokeWidth="13" />
      <path d={d} stroke="#f0d49a" strokeWidth="11" strokeDasharray="3 9" strokeLinecap="butt" />
      <path d={d} stroke="#7b5620" strokeWidth="11" strokeDasharray="2 10" strokeDashoffset="5" strokeLinecap="butt" />
      <path d={d} stroke="#fff0c9" strokeOpacity="0.55" strokeWidth="2.5" transform="translate(0 -4)" />
      <g transform={`translate(${marker} ${my})`} strokeLinecap="butt">
        <rect x="-11" y="-13" width="22" height="26" rx="5" fill="#d9495f" stroke="#fff" strokeWidth="2.5" />
        <path d="M-6 13 L-14 52 L-3 44 L0 54 L4 13 Z M2 13 L14 46 L6 42 Z" fill="#d9495f" stroke="#fff" strokeWidth="1.5" />
        <path d="M-11 0 H11" stroke={GOLD} strokeWidth="5" />
      </g>
    </g>
  );
};

export const RopeScene: React.FC<{
  pos: number;
  /** 0 = سكون، 1 = ذروة السحب. */
  effort: number;
  puller: 0 | 1 | null;
  winner: 0 | 1 | null;
  names: [string, string];
}> = ({ pos, effort, puller, winner, names }) => {
  const marker = 500 + pos * STEP_PX;
  const boyX = 770 + pos * STEP_PX * 0.55;
  const girlX = 230 + pos * STEP_PX * 0.55;
  const mood = (side: 0 | 1): Mood => (winner !== null ? (winner === side ? 'happy' : 'worried') : puller === side ? 'strain' : puller !== null && effort > 0.1 ? 'worried' : 'focus');
  const lean = (side: 0 | 1) => (winner !== null ? (winner === side ? 4 : 10) : 26 + (puller === side ? 12 : puller !== null ? -16 : 0) * effort);
  const bend = (side: 0 | 1) => (winner === side ? 0.1 : 0.62 + (puller === side ? 0.38 * effort : 0));
  const step = (side: 0 | 1) => (puller === side ? 14 * effort : puller !== null ? -10 * effort : 0);
  const cam = 1 + 0.045 * effort;
  const shout = (side: 0 | 1) => {
    const x = side === 0 ? boyX + 40 : girlX - 40;
    return (
      <g transform={`translate(${Math.max(130, Math.min(870, x))} 128)`} fontFamily="Cairo, sans-serif" fontWeight="800" opacity={Math.min(1, effort * 2)}>
        <path d="M-74 -22 H74 Q84 -22 84 -12 V10 Q84 20 74 20 H8 L0 34 L-8 20 H-74 Q-84 20 -84 10 V-12 Q-84 -22 -74 -22 Z" fill="#fff6dc" stroke={GOLD} strokeWidth="2.5" />
        <text y="5" textAnchor="middle" fontSize="19" fill="#0b1838">{side === 0 ? 'هيّا يا صقور! 💪' : 'بقوة المول! 💪'}</text>
      </g>
    );
  };
  const tag = (x: number, name: string, color: string) => (
    <g transform={`translate(${Math.max(90, Math.min(910, x))} 96)`} fontFamily="Cairo, sans-serif" fontWeight="800">
      <rect x="-84" y="-24" width="168" height="36" rx="18" fill="#050d24" opacity="0.8" stroke={color} strokeWidth="2" />
      <text textAnchor="middle" y="2" fontSize="19" fill={color}>{name}</text>
    </g>
  );
  return (
    <svg viewBox={`0 0 ${W} 540`} className="w-full h-auto block" role="img"
      aria-label={`ساحة شدّ الحبل: العلامة ${pos === 0 ? 'في المنتصف' : `نحو ${pos > 0 ? names[0] : names[1]}`}`}>
      <g transform={`translate(${500 + (puller === 0 ? -14 : puller === 1 ? 14 : 0) * effort} 300) scale(${cam}) translate(-500 -300)`}>
        <LabBackdrop />
        <Zones pos={pos} />
        <Puller kind="girl" x={girlX} lean={lean(1)} bend={bend(1)} step={step(1)} mood={mood(1)} celebrate={winner === 1} strainAnim={winner === null && puller === null} />
        <Puller kind="boy" x={boyX} lean={lean(0)} bend={bend(0)} step={step(0)} mood={mood(0)} celebrate={winner === 0} strainAnim={winner === null && puller === null} />
        <Rope girlX={girlX} boyX={boyX} marker={marker} effort={effort} winner={winner} />
        {puller !== null && effort > 0.2 && shout(puller)}
        {winner !== null && [0, 1, 2, 3, 4, 5].map(i => {
          const cx = (winner === 0 ? boyX : girlX) + Math.cos(i * 1.05) * 110, cy = 200 + Math.sin(i * 1.05) * 70;
          return <path key={i} className="mole-drift" style={{ animationDelay: `${i * 0.25}s` }} d={`M${cx} ${cy - 12} L${cx + 4} ${cy - 4} L${cx + 12} ${cy} L${cx + 4} ${cy + 4} L${cx} ${cy + 12} L${cx - 4} ${cy + 4} L${cx - 12} ${cy} L${cx - 4} ${cy - 4} Z`} fill={GOLD} />;
        })}
        {puller !== null && effort > 0.15 && [0, 1, 2, 3, 4].map(i => (
          <circle key={i} cx={(puller === 0 ? boyX : girlX) + (i - 2) * 30} cy={FLOOR - (i % 2) * 8} r={6 + effort * 9} fill="#cfd9f5" opacity={0.18 * effort} />
        ))}
        {tag(girlX, names[1], '#9dbcff')}
        {tag(boyX, names[0], '#f3d892')}
      </g>
    </svg>
  );
};
