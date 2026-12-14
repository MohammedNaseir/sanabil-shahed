/**
 * مشهد ركلة الجزاء من خلف اللاعب: مرمى كبير بقائمين وعارضة وشباك، خط مرمى واضح، حارس، لاعب، وكرة.
 * العشب أزرق ملكي (لا أخضر في هذا المختبر).
 */
import React, { memo } from 'react';
import { BALL_R, GOAL, SPOT_D, type Aim } from './shootout';

export const SCENE = { w: 1000, h: 600 };
const CAM_D = 17;
const CAM_H = 3;
const F = 1360;
const HORIZON = 120;
const GOLD = '#ddb455';

export function proj(x: number, y: number, d: number) {
  const s = F / (CAM_D - d);
  return { x: 500 + x * s, y: HORIZON + (CAM_H - y) * s, s };
}
/** نقطة على الشاشة ← نقطة التصويب على مستوى خط المرمى. */
export function unprojectAtLine(sx: number, sy: number): Aim {
  const s = F / CAM_D;
  return { x: (sx - 500) / s, y: CAM_H - (sy - HORIZON) / s };
}

const P = (x: number, y: number, d: number) => { const q = proj(x, y, d); return `${q.x.toFixed(1)} ${q.y.toFixed(1)}`; };
const rand = (n: number) => { const v = Math.sin(n * 77.7 + 3.1) * 43758.5453; return v - Math.floor(v); };

const Backdrop = memo(function Backdrop({ cheer }: { cheer: boolean }) {
  const crowd = ['#ddb455', '#6f9bf5', '#cfd9f5', '#2f6fd6', '#f6e2a8', '#c43a4d', '#9fb2e3'];
  const stripes = [];
  for (let i = 0; i < 9; i++) {
    const d0 = -3 + i * 1.5, d1 = d0 + 1.5;
    stripes.push(<path key={i} d={`M${P(-12, 0, d0)} L${P(12, 0, d0)} L${P(12, 0, d1)} L${P(-12, 0, d1)} Z`} fill={i % 2 ? '#1c3f91' : '#2450ad'} />);
  }
  const line = (x0: number, d0: number, x1: number, d1: number, w = 4) => <path d={`M${P(x0, 0, d0)} L${P(x1, 0, d1)}`} stroke="#fff" strokeWidth={w} fill="none" strokeLinecap="round" />;
  return (
    <g>
      <defs>
        <linearGradient id="mp-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#040a1f" /><stop offset="1" stopColor="#12275a" /></linearGradient>
        <radialGradient id="mp-glow"><stop offset="0" stopColor="#fffbe8" stopOpacity="0.9" /><stop offset="1" stopColor="#fffbe8" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width={SCENE.w} height={SCENE.h} fill="url(#mp-sky)" />
      <g className={cheer ? 'crowd-cheer' : ''}>
        {Array.from({ length: 6 }, (_, row) => (
          <g key={row} className="crowd-row" style={{ animationDelay: `${row * 0.21}s` }}>
            {Array.from({ length: 44 }, (_, i) => {
              const x = 10 + (i + (row % 2) * 0.5) * 22.8, y = 62 + row * 27;
              const c = crowd[Math.floor(rand(row * 60 + i) * crowd.length)];
              return <g key={i}><rect x={x - 8} y={y + 4} width="16" height="16" rx="6" fill={c} opacity="0.85" /><circle cx={x} cy={y} r="6.5" fill="#e8c9a6" /></g>;
            })}
          </g>
        ))}
      </g>
      {[90, 910].map(x => <g key={x}><circle cx={x} cy="40" r="60" fill="url(#mp-glow)" />{[-24, -8, 8, 24].map(dx => <rect key={dx} x={x + dx - 6} y="30" width="12" height="9" rx="2" fill="#fffbe8" />)}</g>)}
      <rect x="0" y="228" width={SCENE.w} height="38" fill="#0b1838" />
      {['SANABIL', 'صقور الكيمياء', 'المول', 'الكتلة المولية', 'أ. شهد نصير'].map((t, i) => (
        <g key={t}><rect x={i * 200 + 2} y="232" width="196" height="30" fill={i % 2 ? '#1f3f99' : '#c8962e'} /><text x={i * 200 + 100} y="253" textAnchor="middle" fontSize="16" fontWeight="800" fill={i % 2 ? '#fff' : '#0b1838'} fontFamily="Cairo, sans-serif">{t}</text></g>
      ))}
      <rect x="0" y="266" width={SCENE.w} height={SCENE.h - 266} fill="#17347c" />
      {stripes}
      {/* خط المرمى ومنطقتا المرمى والجزاء وعلامة الجزاء */}
      {line(-11, 0, 11, 0, 7)}
      {line(-5.6, 0, -5.6, 3, 3)}{line(5.6, 0, 5.6, 3, 3)}{line(-5.6, 3, 5.6, 3, 3)}
      {(() => { const p = proj(0, 0, SPOT_D); return <ellipse cx={p.x} cy={p.y} rx="22" ry="8" fill="#fff" />; })()}
    </g>
  );
});

/** الشباك والقائمان والعارضة. الشباك خلف الكرة داخل المرمى، والإطار أمامها. */
export const Net: React.FC<{ shake: number }> = ({ shake }) => {
  const W = GOAL.halfW, H = GOAL.h, D = -GOAL.depth;
  const lines: string[] = [];
  for (let i = 0; i <= 20; i++) { const x = -W + (2 * W * i) / 20; lines.push(`M${P(x, 0, D)} L${P(x, H * 0.92, D)} L${P(x, H, 0)}`); }
  for (let j = 0; j <= 8; j++) { const y = (H * 0.92 * j) / 8; lines.push(`M${P(-W, y, D)} L${P(W, y, D)}`, `M${P(-W, y / 0.92, 0)} L${P(-W, y, D)}`, `M${P(W, y / 0.92, 0)} L${P(W, y, D)}`); }
  return (
    <g key={shake} className={shake ? 'net-shake' : ''}>
      <path d={`M${P(-W, 0, D)} L${P(-W, H * 0.92, D)} L${P(W, H * 0.92, D)} L${P(W, 0, D)} Z`} fill="#050d24" opacity="0.45" />
      <path d={lines.join(' ')} stroke="#fff" strokeOpacity="0.42" strokeWidth="1.3" fill="none" />
    </g>
  );
};

export const Frame: React.FC = () => {
  const x = GOAL.halfW + GOAL.post, y = GOAL.h + GOAL.post;
  const d = `M${P(-x, 0, 0)} L${P(-x, y, 0)} L${P(x, y, 0)} L${P(x, 0, 0)}`;
  const w = GOAL.post * 2 * (F / CAM_D);
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke="#0b1838" strokeWidth={w + 5} />
      <path d={d} stroke="#ffffff" strokeWidth={w} />
    </g>
  );
};

export const KeeperFig: React.FC<{ x: number; y: number; dive: number }> = ({ x, y, dive }) => {
  // dive: 0 واقف في المنتصف ← 1 مرتمٍ نحو الموضع المختار
  const cx = x * dive;
  const cy = 1 + (y - 1) * dive;
  const c = proj(cx, cy, 0.3);
  const k = c.s / 100;
  const rot = dive * x * 24;
  const ground = proj(cx, 0, 0.3);
  return (
    <g>
      <ellipse cx={ground.x} cy={ground.y + 4} rx={46} ry="9" fill="#000" opacity="0.3" />
      <g transform={`translate(${c.x} ${c.y}) rotate(${rot}) scale(${k})`}>
        <path d="M-22 20 L-28 96 M22 20 L28 96" stroke="#13265a" strokeWidth="20" strokeLinecap="round" />
        <ellipse cx="-30" cy="100" rx="16" ry="8" fill="#0b1020" /><ellipse cx="30" cy="100" rx="16" ry="8" fill="#0b1020" />
        <rect x="-30" y="-46" width="60" height="78" rx="20" fill="#c43a4d" />
        <path d={dive > 0.3 ? 'M-24 -34 L-66 -86 M24 -34 L66 -86' : 'M-24 -32 L-72 -6 M24 -32 L72 -6'} stroke="#c43a4d" strokeWidth="17" strokeLinecap="round" />
        {(dive > 0.3 ? [[-72, -92], [72, -92]] : [[-80, -3], [80, -3]]).map(([gx, gy], i) => <circle key={i} cx={gx} cy={gy} r="14" fill="#f1d34a" stroke="#0b1838" strokeWidth="3" />)}
        <circle cx="0" cy="-68" r="21" fill="#d9a77c" />
        <path d="M-21 -72 Q0 -100 21 -72 Q6 -82 -21 -72 Z" fill="#15110d" />
        <circle cx="-7" cy="-68" r="2.6" fill="#1b1410" /><circle cx="7" cy="-68" r="2.6" fill="#1b1410" />
        <text y="4" textAnchor="middle" fontSize="28" fontWeight="800" fill="#fff" fontFamily="Cairo, sans-serif">1</text>
      </g>
    </g>
  );
};

/** اللاعب من الخلف؛ run: 0..1 تقدّم نحو الكرة، kick: -1..1 حركة الساق. */
export const ShooterFig: React.FC<{ color: string; num: string; name: string; run: number; kick: number; cheer: boolean }> = ({ color, num, name, run, kick, cheer }) => {
  const x = -2.5 + 1.9 * run;
  const d = SPOT_D + 0.5 - 0.35 * run;
  const p = proj(x, 0, d);
  const k = p.s / 155;
  const sw = run > 0 && run < 1 ? Math.sin(run * 16) * 22 : 0;
  return (
    <g transform={`translate(${p.x} ${p.y}) scale(${k})`}>
      <ellipse cx="0" cy="0" rx="52" ry="11" fill="#000" opacity="0.3" />
      <g transform={`rotate(${sw - 4} -18 -110)`}><path d="M-18 -110 L-24 -10" stroke="#d9a77c" strokeWidth="21" strokeLinecap="round" /><path d="M-22 -55 L-24 -10" stroke={color} strokeWidth="22" strokeLinecap="round" /><ellipse cx="-24" cy="-6" rx="17" ry="10" fill="#0b1020" /></g>
      <g transform={`rotate(${-sw - kick * 34} 18 -110)`}><path d="M18 -110 L24 -10" stroke="#d9a77c" strokeWidth="21" strokeLinecap="round" /><path d="M22 -55 L24 -10" stroke={color} strokeWidth="22" strokeLinecap="round" /><ellipse cx="24" cy="-6" rx="17" ry="10" fill="#0b1020" /></g>
      <rect x="-34" y="-128" width="68" height="34" rx="12" fill="#13265a" />
      <path d={cheer ? 'M-30 -200 L-66 -268 M30 -200 L66 -268' : `M-32 -198 L${-52 - sw / 2} -136 M32 -198 L${52 - sw / 2} -136`} stroke="#d9a77c" strokeWidth="17" strokeLinecap="round" />
      <rect x="-38" y="-216" width="76" height="96" rx="24" fill={color} />
      <text x="0" y="-150" textAnchor="middle" fontSize="40" fontWeight="800" fill="#0b1838" fontFamily="Cairo, sans-serif">{num}</text>
      <circle cx="0" cy="-244" r="27" fill="#d9a77c" />
      <path d="M-27 -244 Q-26 -278 0 -277 Q26 -278 27 -244 Q20 -228 0 -226 Q-20 -228 -27 -244 Z" fill="#20150d" />
      <text x="0" y="-292" textAnchor="middle" fontSize="28" fontWeight="800" fill="#fff6dc" stroke="#050d24" strokeWidth="7" paintOrder="stroke" fontFamily="Cairo, sans-serif">{name}</text>
    </g>
  );
};

export const BallFig: React.FC<{ x: number; y: number; d: number; spin: number }> = ({ x, y, d, spin }) => {
  const p = proj(x, y, d);
  const g = proj(x, 0, d);
  const r = BALL_R * p.s;
  return (
    <g>
      <ellipse cx={g.x} cy={g.y} rx={r * 1.05} ry={r * 0.34} fill="#000" opacity="0.32" />
      <g transform={`translate(${p.x} ${p.y}) rotate(${spin})`}>
        <circle r={r} fill="#fff" stroke="#0b1838" strokeWidth="1.6" />
        <path d={`M0 ${-r * 0.5} L${r * 0.48} ${-r * 0.15} L${r * 0.3} ${r * 0.42} L${-r * 0.3} ${r * 0.42} L${-r * 0.48} ${-r * 0.15} Z`} fill="#0b1838" />
        <path d={`M0 ${-r * 0.5} V${-r} M${r * 0.48} ${-r * 0.15} L${r * 0.95} ${-r * 0.3} M${r * 0.3} ${r * 0.42} L${r * 0.6} ${r * 0.8} M${-r * 0.3} ${r * 0.42} L${-r * 0.6} ${r * 0.8} M${-r * 0.48} ${-r * 0.15} L${-r * 0.95} ${-r * 0.3}`} stroke="#0b1838" strokeWidth="1.4" fill="none" />
      </g>
    </g>
  );
};

export const AimMark: React.FC<{ aim: Aim }> = ({ aim }) => {
  const p = proj(aim.x, aim.y, 0);
  return (
    <g transform={`translate(${p.x} ${p.y})`} fill="none" stroke={GOLD} strokeWidth="4" pointerEvents="none">
      <circle r="20" /><circle r="4" fill={GOLD} stroke="none" /><path d="M-30 0 H-14 M14 0 H30 M0 -30 V-14 M0 14 V30" />
    </g>
  );
};

export { Backdrop };
