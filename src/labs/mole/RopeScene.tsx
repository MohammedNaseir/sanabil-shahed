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

/** دوران نقطة حول القدمين بزاوية (درجات). */
const turn = (x: number, y: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  return { x: x * Math.cos(a) - y * Math.sin(a), y: x * Math.sin(a) + y * Math.cos(a) };
};

const HAND_Y = ROPE_Y - FLOOR;
const HANDS = [-70, -38];

/** يُرسم متجهًا نحو اليسار (نحو المنتصف للطالب)، وتُعكس الطالبة أفقيًا. القدمان عند (0,0). */
const Arms: React.FC<{ lean: number; sleeve: string; cuff: string; skin: string; back?: boolean }> = ({ lean, sleeve, cuff, skin, back }) => {
  const sh = turn(back ? 14 : -6, -168, lean);
  const hx = back ? HANDS[1] : HANDS[0];
  const ex = (sh.x + hx) / 2 + 10, ey = (sh.y + HAND_Y) / 2 + (back ? 22 : 30);
  return (
    <g opacity={back ? 0.9 : 1}>
      <path d={`M${sh.x} ${sh.y} Q${ex} ${ey} ${hx + 8} ${HAND_Y + 3}`} stroke={sleeve} strokeWidth="23" strokeLinecap="round" fill="none" />
      <path d={`M${hx + 14} ${HAND_Y + 6} L${hx + 4} ${HAND_Y + 1}`} stroke={cuff} strokeWidth="23" />
      <circle cx={hx} cy={HAND_Y} r="11.5" fill={skin} stroke="#0b1838" strokeWidth="1.5" />
      <path d={`M${hx - 6} ${HAND_Y - 6} V${HAND_Y + 7} M${hx} ${HAND_Y - 8} V${HAND_Y + 8} M${hx + 6} ${HAND_Y - 6} V${HAND_Y + 7}`} stroke="#0b1838" strokeOpacity="0.3" strokeWidth="1.4" />
    </g>
  );
};

const Face: React.FC<{ strain: number; happy: boolean }> = ({ strain, happy }) => (
  <g stroke="#2a1a14" strokeLinecap="round" fill="none">
    <path d={strain > 0.3 ? 'M-20 -8 L-9 -5' : 'M-20 -9 Q-15 -12 -9 -9'} strokeWidth="2.6" />
    <circle cx="-13" cy="0" r="2.8" fill="#2a1a14" stroke="none" />
    <path d={happy ? 'M-19 12 Q-12 20 -4 13' : strain > 0.3 ? 'M-18 14 H-6' : 'M-18 13 Q-12 17 -5 13'} strokeWidth="2.6" />
  </g>
);

const Boy: React.FC<{ x: number; lean: number; strain: number; happy: boolean; step: number }> = ({ x, lean, strain, happy, step }) => {
  const hip = turn(6, -92, lean), head = turn(8, -208, lean);
  return (
    <g transform={`translate(${x} ${FLOOR})`}>
      <ellipse cx="0" cy="6" rx="82" ry="12" fill="#000" opacity="0.35" />
      <Arms lean={lean} sleeve="#e3e9fa" cuff="#2f6fd6" skin="#d9a77c" back />
      <path d={`M${hip.x} ${hip.y} L${34 + step} -48 L${48 + step} -6`} stroke="#0f1f4d" strokeWidth="27" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={`M${hip.x} ${hip.y} L${-30 - step} -50 L${-52 - step} -6`} stroke="#16285e" strokeWidth="28" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={`M${56 + step} -4 h-30 M${-44 - step} -4 h-32`} stroke="#ddb455" strokeWidth="15" strokeLinecap="round" />
      <g transform={`rotate(${lean})`}>
        <path d="M-24 -180 Q4 -192 30 -178 L38 -70 Q4 -60 -30 -72 Z" fill="#f4f7ff" stroke="#b9c6e6" strokeWidth="2" />
        <path d="M-8 -180 L4 -140 L16 -180 Z" fill="#2f6fd6" />
        <path d="M4 -140 V-66" stroke="#b9c6e6" strokeWidth="2" />
        <rect x="10" y="-128" width="18" height="20" rx="3" fill="#e9eefb" stroke="#b9c6e6" />
      </g>
      <g transform={`translate(${head.x} ${head.y}) rotate(${lean * 0.4})`}>
        <circle r="28" fill="#d9a77c" />
        <path d="M-27 -6 Q-28 -36 4 -33 Q32 -30 28 6 Q24 18 18 16 Q20 -10 6 -15 Q-10 -12 -27 -6 Z" fill="#20150d" />
        <Face strain={strain} happy={happy} />
      </g>
      <Arms lean={lean} sleeve="#f4f7ff" cuff="#2f6fd6" skin="#d9a77c" />
    </g>
  );
};

const Girl: React.FC<{ x: number; lean: number; strain: number; happy: boolean; step: number }> = ({ x, lean, strain, happy, step }) => {
  const head = turn(6, -206, lean), sh = turn(2, -172, lean), sh2 = turn(20, -166, lean);
  return (
    <g transform={`translate(${x} ${FLOOR}) scale(-1 1)`}>
      <ellipse cx="0" cy="6" rx="82" ry="12" fill="#000" opacity="0.35" />
      <Arms lean={lean} sleeve="#22418f" cuff="#ddb455" skin="#f1d3b3" back />
      <path d={`M${-42 - step} -6 h-24 M${52 + step} -6 h-22`} stroke="#ddb455" strokeWidth="14" strokeLinecap="round" />
      {/* الجلباب الواسع الطويل */}
      <path d={`M${sh.x - 24} ${sh.y} Q${sh.x + 6} ${sh.y - 14} ${sh2.x + 18} ${sh2.y} L${62 + step} -10 Q0 6 ${-58 - step} -10 Z`} fill="#2a4fb0" stroke="#15296a" strokeWidth="2.5" strokeLinejoin="round" />
      <path d={`M${-52 - step} -20 Q0 -4 ${56 + step} -20`} stroke="#ddb455" strokeWidth="5" fill="none" />
      <path d={`M${sh.x} ${sh.y + 30} L${-12} -18`} stroke="#15296a" strokeWidth="2.5" fill="none" />
      <g transform={`translate(${head.x} ${head.y}) rotate(${lean * 0.4})`}>
        {/* الوشاح يغطي الشعر والرقبة */}
        <path d="M-4 -37 C-36 -36 -36 4 -28 20 C-34 40 -20 54 4 56 C32 58 46 40 36 16 C40 -14 24 -38 -4 -37 Z" fill="#f4f7ff" stroke="#c3cfee" strokeWidth="2.5" />
        <ellipse cx="-9" cy="0" rx="19" ry="24" fill="#f1d3b3" stroke="#c3cfee" strokeWidth="2" />
        <Face strain={strain} happy={happy} />
        <rect x="-23" y="-8" width="20" height="15" rx="7" fill="#cfe6ff" fillOpacity="0.45" stroke="#ddb455" strokeWidth="2.4" />
      </g>
      <Arms lean={lean} sleeve="#2a4fb0" cuff="#ddb455" skin="#f1d3b3" />
    </g>
  );
};

/** الحبل: ألياف مجدولة؛ يرتخي قليلاً في السكون ويشتد عند السحب. */
const Rope: React.FC<{ girlX: number; boyX: number; marker: number; effort: number }> = ({ girlX, boyX, marker, effort }) => {
  const g1 = girlX - HANDS[0], g2 = girlX - HANDS[1]; // يدا الطالبة (معكوسة)
  const b1 = boyX + HANDS[0], b2 = boyX + HANDS[1];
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
  const boyLean = 13 + (puller === 0 ? 11 : puller === 1 ? -8 : 0) * effort + (winner === 1 ? -10 : 0);
  const girlLean = 13 + (puller === 1 ? 11 : puller === 0 ? -8 : 0) * effort + (winner === 0 ? -10 : 0);
  const cam = 1 + 0.045 * effort;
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
        <Girl x={girlX} lean={girlLean} strain={effort} happy={winner === 1} step={puller === 1 ? 10 * effort : 0} />
        <Boy x={boyX} lean={boyLean} strain={effort} happy={winner === 0} step={puller === 0 ? 10 * effort : 0} />
        <Rope girlX={girlX} boyX={boyX} marker={marker} effort={effort} />
        {puller !== null && effort > 0.15 && [0, 1, 2, 3, 4].map(i => (
          <circle key={i} cx={(puller === 0 ? boyX : girlX) + (i - 2) * 30} cy={FLOOR - (i % 2) * 8} r={6 + effort * 9} fill="#cfd9f5" opacity={0.18 * effort} />
        ))}
        {tag(girlX, names[1], '#9dbcff')}
        {tag(boyX, names[0], '#f3d892')}
      </g>
    </svg>
  );
};
