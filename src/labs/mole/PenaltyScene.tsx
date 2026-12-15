/**
 * عدسة التصويب في «مباراة الصقور»: المرمى من خلف اللاعب (قائمان وعارضة وشباك وحارس)، يلمس الطالب المكان
 * الذي يريد التسديد إليه. الإحداثيات بالمتر في فضاء المرمى نفسه الذي يحكم به shootout.ts.
 */
import React from 'react';
import { GOAL, type Aim } from './shootout';

export const SCENE = { w: 1000, h: 600 };
const CAM_D = 17;
const CAM_H = 3;
const F = 1360;
const HORIZON = 120;
const GOLD = '#ddb455';
/** الجزء الظاهر من المشهد في عدسة التصويب. */
export const PAD_BOX = { x: 60, y: 40, w: 880, h: 360 };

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

const Net: React.FC = () => {
  const W = GOAL.halfW, H = GOAL.h, D = -GOAL.depth;
  const lines: string[] = [];
  for (let i = 0; i <= 20; i++) { const x = -W + (2 * W * i) / 20; lines.push(`M${P(x, 0, D)} L${P(x, H * 0.92, D)} L${P(x, H, 0)}`); }
  for (let j = 0; j <= 8; j++) { const y = (H * 0.92 * j) / 8; lines.push(`M${P(-W, y, D)} L${P(W, y, D)}`, `M${P(-W, y / 0.92, 0)} L${P(-W, y, D)}`, `M${P(W, y / 0.92, 0)} L${P(W, y, D)}`); }
  return (
    <g>
      <path d={`M${P(-W, 0, D)} L${P(-W, H * 0.92, D)} L${P(W, H * 0.92, D)} L${P(W, 0, D)} Z`} fill="#0a2a14" opacity="0.4" />
      <path d={lines.join(' ')} stroke="#fff" strokeOpacity="0.45" strokeWidth="1.3" fill="none" />
    </g>
  );
};

const Frame: React.FC = () => {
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

const Keeper: React.FC<{ color: string }> = ({ color }) => {
  const c = proj(0, 1, 0.3);
  const k = c.s / 100;
  return (
    <g transform={`translate(${c.x} ${c.y}) scale(${k})`} opacity="0.92">
      <path d="M-22 20 L-28 96 M22 20 L28 96" stroke="#13265a" strokeWidth="20" strokeLinecap="round" />
      <rect x="-30" y="-46" width="60" height="78" rx="20" fill={color} />
      <path d="M-24 -32 L-72 -6 M24 -32 L72 -6" stroke={color} strokeWidth="17" strokeLinecap="round" />
      {[[-80, -3], [80, -3]].map(([gx, gy], i) => <circle key={i} cx={gx} cy={gy} r="14" fill="#f1d34a" stroke="#0b1838" strokeWidth="3" />)}
      <circle cx="0" cy="-68" r="21" fill="#d9a77c" />
      <path d="M-21 -72 Q0 -100 21 -72 Q6 -82 -21 -72 Z" fill="#15110d" />
    </g>
  );
};

/** عدسة التصويب: لمسة على المرمى تحدّد نقطة التسديد. */
export const AimPad: React.FC<{ aim: Aim; keeperColor: string; onAim: (sx: number, sy: number) => void }> = ({ aim, keeperColor, onAim }) => {
  const p = proj(aim.x, aim.y, 0);
  return (
    <svg viewBox={`${PAD_BOX.x} ${PAD_BOX.y} ${PAD_BOX.w} ${PAD_BOX.h}`} className="w-full h-auto block cursor-crosshair touch-none rounded-2xl"
      role="img" aria-label="عدسة التصويب: المس داخل المرمى أو حوله لتحديد مكان التسديد"
      onPointerDown={e => { const r = e.currentTarget.getBoundingClientRect(); onAim(PAD_BOX.x + ((e.clientX - r.left) / r.width) * PAD_BOX.w, PAD_BOX.y + ((e.clientY - r.top) / r.height) * PAD_BOX.h); }}>
      <defs>
        <linearGradient id="ap-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0a1638" /><stop offset="1" stopColor="#1b3570" /></linearGradient>
      </defs>
      <rect x={PAD_BOX.x} y={PAD_BOX.y} width={PAD_BOX.w} height={PAD_BOX.h} fill="url(#ap-sky)" />
      <rect x={PAD_BOX.x} y={proj(0, 0, 0).y - 4} width={PAD_BOX.w} height="200" fill="#2f8f3f" />
      {Array.from({ length: 6 }, (_, i) => <rect key={i} x={PAD_BOX.x + i * 160} y={proj(0, 0, 0).y - 4} width="80" height="200" fill="#38a149" />)}
      <path d={`M${PAD_BOX.x} ${proj(0, 0, 0).y} H${PAD_BOX.x + PAD_BOX.w}`} stroke="#fff" strokeWidth="6" />
      <Net />
      <Keeper color={keeperColor} />
      <Frame />
      <g transform={`translate(${p.x} ${p.y})`} fill="none" stroke={GOLD} strokeWidth="5" pointerEvents="none">
        <circle r="24" /><circle r="5" fill={GOLD} stroke="none" /><path d="M-36 0 H-16 M16 0 H36 M0 -36 V-16 M0 16 V36" />
      </g>
    </svg>
  );
};
