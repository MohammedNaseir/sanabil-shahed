/**
 * مشهد استاد «مباراة الصقور»: خلفية ثابتة (مدرجات وجمهور وأعلام وكشافات ولوحات إعلانية وعشب وخطوط ومرميان ومقاعد بدلاء)
 * وطبقة ممثلين متحركة (لاعبان وحارسان وكرة). إسقاط منظوري من جانب الملعب كأنه كاميرا بث تلفزيوني.
 * الشخصيات تُرسم بمفاصل (رأس وجذع وذراعان وساقان) وتتحرك فعلاً بالركض والتسديد والانبطاح والاحتفال.
 */
import React, { memo } from 'react';
import { PITCH, POSTS, SPOTS, VB, pitchLines, project, stripes } from './pitch';

const GOLD = '#ddb455';

// ---------------- الحالة الديناميكية ----------------

export interface Actor {
  u: number; z: number;
  /** +1 يواجه اليمين (u المتزايد)، -1 يواجه اليسار. */
  face: 1 | -1;
  phase: number; run: boolean;
  /** حركة التسديد: -1..1 (سالب = سحب الساق للخلف، موجب = ضربة للأمام). */
  kick: number;
  /** قفزة (0..1). */
  jump: number;
  /** زاوية الانبطاح بالدرجات (حارس). */
  dive: number;
  cheer: boolean;
  sad: boolean;
}

export interface Scene {
  a: Actor; b: Actor; gkA: Actor; gkB: Actor;
  ball: { u: number; z: number; h: number; spin: number; visible: boolean };
  /** اهتزاز شباك المرمى الأيسر والأيمن (مفتاح يتغير عند كل هدف). */
  netKey: [number, number];
}

const actor = (u: number, z: number, face: 1 | -1): Actor => ({ u, z, face, phase: 0, run: false, kick: 0, jump: 0, dive: 0, cheer: false, sad: false });

export const HOME = {
  a: { u: 63, z: 41, face: -1 as const },
  b: { u: 42, z: 27, face: 1 as const },
  gkA: { u: 103.4, z: 34, face: -1 as const },
  gkB: { u: 1.6, z: 34, face: 1 as const },
};

export function initialScene(): Scene {
  return {
    a: actor(HOME.a.u, 78, HOME.a.face), b: actor(HOME.b.u, 78, HOME.b.face),
    gkA: actor(HOME.gkA.u, HOME.gkA.z, HOME.gkA.face), gkB: actor(HOME.gkB.u, HOME.gkB.z, HOME.gkB.face),
    ball: { u: 52.5, z: 34, h: 0, spin: 0, visible: true },
    netKey: [0, 0],
  };
}

// ---------------- لاعب بمفاصل ----------------

interface Kit { shirt: string; shirt2: string; shorts: string; sock: string; skin: string; hair: string }

export const KITS = {
  a: { shirt: '#ddb455', shirt2: '#a87d2c', shorts: '#13265a', sock: '#ddb455', skin: '#e9c49c', hair: '#2a1a10' } as Kit,
  b: { shirt: '#2f6fd6', shirt2: '#1c4aa0', shorts: '#f1f5ff', sock: '#2f6fd6', skin: '#d9a77c', hair: '#15110d' } as Kit,
  gkA: { shirt: '#1a1f2e', shirt2: '#3a4255', shorts: '#1a1f2e', sock: '#1a1f2e', skin: '#e9c49c', hair: '#2a1a10' } as Kit,
  gkB: { shirt: '#c43a4d', shirt2: '#8f2336', shorts: '#2a0f16', sock: '#c43a4d', skin: '#d9a77c', hair: '#15110d' } as Kit,
};

const Figure: React.FC<{ a: Actor; kit: Kit; name?: string; gk?: boolean; num: string }> = ({ a, kit, name, gk, num }) => {
  const p = project(a.u, a.z);
  const k = p.s * 0.95;
  const sw = Math.sin(a.phase);
  // زوايا الأطراف (موجب = للأمام)
  let legF = 4, legB = -4, armF = 0, armB = 0;
  if (a.run) { legF = sw * 42; legB = -sw * 42; armF = -sw * 38; armB = sw * 38; }
  if (a.kick !== 0) { legF = a.kick * 88; legB = -6; armF = -a.kick * 30; armB = 40; }
  if (a.cheer) { armF = 158; armB = 158; }
  if (gk && a.dive !== 0) { armF = 160; armB = 160; legF = 14; legB = -14; }
  if (a.sad) { armF = 20; armB = 20; }
  const lift = a.jump * 26;
  const body = `scale(${a.face} 1) rotate(${a.dive} 0 -48)`;
  const arm = (ang: number, back: boolean) => (
    <g transform={`translate(0 -86) rotate(${-ang})`} opacity={back ? 0.92 : 1}>
      <rect x="-4.5" y="0" width="9" height="32" rx="4.5" fill={kit.skin} />
      <rect x="-5" y="0" width="10" height="13" rx="4.5" fill={back ? kit.shirt2 : kit.shirt} />
      {gk && <rect x="-5.5" y="26" width="11" height="9" rx="4" fill="#f1d34a" />}
    </g>
  );
  const leg = (ang: number, back: boolean) => (
    <g transform={`translate(0 -42) rotate(${-ang})`}>
      <rect x="-5.5" y="0" width="11" height="22" rx="5" fill={kit.skin} />
      <rect x="-5.5" y="20" width="11" height="22" rx="4" fill={back ? kit.shirt2 : kit.sock} />
      <ellipse cx="3.5" cy="43" rx="8.5" ry="4.2" fill="#0b1020" />
    </g>
  );
  return (
    <g>
      <g transform={`translate(${p.x.toFixed(1)} ${(p.y - lift).toFixed(1)}) scale(${k.toFixed(3)})`}>
        <ellipse cx="0" cy={lift / k + 2} rx={26 - lift * 0.25} ry="6" fill="#000" opacity="0.32" />
        <g transform={body}>
          {leg(legB, true)}
          {arm(armB, true)}
          <rect x="-14" y="-54" width="28" height="18" rx="5" fill={kit.shorts} />
          <rect x="-15" y="-94" width="30" height="46" rx="11" fill={kit.shirt} />
          <rect x="-15" y="-80" width="30" height="7" fill={kit.shirt2} opacity="0.55" />
          <text x="0" y="-62" textAnchor="middle" fontSize="15" fontWeight="800" fill={gk ? '#f1d34a' : kit.shorts} fontFamily="Cairo, sans-serif" transform={`scale(${a.face} 1)`}>{num}</text>
          {leg(legF, false)}
          <circle cx="0" cy="-106" r="12.5" fill={kit.skin} />
          <path d="M-12.5 -108 Q0 -126 12.5 -108 Q4 -114 -12.5 -108 Z" fill={kit.hair} />
          <circle cx="6" cy="-106" r="1.6" fill="#1b1410" />
          {arm(armF, false)}
        </g>
      </g>
      {name && (
        <text x={p.x.toFixed(1)} y={(p.y - lift - 134 * k).toFixed(1)} textAnchor="middle" fontSize={22 * (0.85 + 0.25 * p.s)} fontWeight="800" fill="#fff6dc" stroke="#050d24" strokeWidth="5.5" paintOrder="stroke" fontFamily="Cairo, sans-serif">{name}</text>
      )}
    </g>
  );
};

// ---------------- المرميان ----------------

const goalPaths = (goalU: number) => {
  const d = goalU === 0 ? -PITCH.GOAL_DEPTH : PITCH.GOAL_DEPTH;
  const P = (u: number, z: number, h: number) => { const q = project(u, z, h); return `${q.x.toFixed(1)} ${q.y.toFixed(1)}`; };
  const H = PITCH.GOAL_H;
  const frame = `M${P(goalU, POSTS.z1, 0)} L${P(goalU, POSTS.z1, H)} L${P(goalU, POSTS.z2, H)} L${P(goalU, POSTS.z2, 0)}`;
  const back = `M${P(goalU + d, POSTS.z1, 0)} L${P(goalU + d, POSTS.z1, H * 0.9)} L${P(goalU + d, POSTS.z2, H * 0.9)} L${P(goalU + d, POSTS.z2, 0)} Z`;
  const net: string[] = [
    `M${P(goalU, POSTS.z1, H)} L${P(goalU + d, POSTS.z1, H * 0.9)}`, `M${P(goalU, POSTS.z2, H)} L${P(goalU + d, POSTS.z2, H * 0.9)}`,
    `M${P(goalU, POSTS.z1, 0)} L${P(goalU + d, POSTS.z1, 0)}`, `M${P(goalU, POSTS.z2, 0)} L${P(goalU + d, POSTS.z2, 0)}`,
  ];
  for (let i = 1; i < 10; i++) {
    const z = POSTS.z1 + ((POSTS.z2 - POSTS.z1) * i) / 10;
    net.push(`M${P(goalU + d, z, 0)} L${P(goalU + d, z, H * 0.9)}`, `M${P(goalU, z, H)} L${P(goalU + d, z, H * 0.9)}`);
  }
  for (let j = 1; j < 6; j++) {
    const h = (H * 0.9 * j) / 6;
    net.push(`M${P(goalU + d, POSTS.z1, h)} L${P(goalU + d, POSTS.z2, h)}`, `M${P(goalU, POSTS.z1, (H * j) / 6)} L${P(goalU + d, POSTS.z1, h)}`, `M${P(goalU, POSTS.z2, (H * j) / 6)} L${P(goalU + d, POSTS.z2, h)}`);
  }
  return { frame, back, net };
};

const GOALS = [goalPaths(0), goalPaths(PITCH.L)];

const GoalView: React.FC<{ i: 0 | 1; shakeKey: number }> = ({ i, shakeKey }) => (
  <g>
    <path d={GOALS[i].back} fill="#0b1838" opacity="0.25" />
    <g key={shakeKey} className={shakeKey > 0 ? 'net-shake' : ''}>
      <path d={GOALS[i].net.join(' ')} stroke="#fff" strokeOpacity="0.38" strokeWidth="1" fill="none" />
    </g>
    <path d={GOALS[i].frame} stroke="#fff" strokeWidth="3.2" fill="none" strokeLinejoin="round" strokeLinecap="round" />
  </g>
);

// ---------------- الكرة ----------------

const Ball: React.FC<{ b: Scene['ball'] }> = ({ b }) => {
  if (!b.visible) return null;
  const g = project(b.u, b.z, 0);
  const p = project(b.u, b.z, b.h);
  const r = 8.5 * p.s;
  return (
    <g>
      <ellipse cx={g.x} cy={g.y + 1} rx={r * (1.1 - Math.min(0.5, b.h * 0.12))} ry={r * 0.38} fill="#000" opacity={Math.max(0.12, 0.38 - b.h * 0.08)} />
      <g transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${(b.spin).toFixed(0)})`}>
        <circle r={r} fill="#fff" stroke="#0b1838" strokeWidth="1.2" />
        <path d={`M0 ${-r * 0.5} L${r * 0.48} ${-r * 0.15} L${r * 0.3} ${r * 0.42} L${-r * 0.3} ${r * 0.42} L${-r * 0.48} ${-r * 0.15} Z`} fill="#0b1838" />
        <path d={`M0 ${-r * 0.5} V${-r} M${r * 0.48} ${-r * 0.15} L${r * 0.95} ${-r * 0.3} M${r * 0.3} ${r * 0.42} L${r * 0.6} ${r * 0.8} M${-r * 0.3} ${r * 0.42} L${-r * 0.6} ${r * 0.8} M${-r * 0.48} ${-r * 0.15} L${-r * 0.95} ${-r * 0.3}`} stroke="#0b1838" strokeWidth="1.1" fill="none" />
      </g>
    </g>
  );
};

// ---------------- طبقة الممثلين ----------------

export const Actors: React.FC<{ scene: Scene; names: [string, string] }> = ({ scene, names }) => {
  const items: { z: number; node: React.ReactNode }[] = [
    { z: scene.gkA.z, node: <Figure key="gkA" a={scene.gkA} kit={KITS.gkA} gk num="1" /> },
    { z: scene.gkB.z, node: <Figure key="gkB" a={scene.gkB} kit={KITS.gkB} gk num="1" /> },
    { z: scene.a.z, node: <Figure key="a" a={scene.a} kit={KITS.a} name={names[0]} num="9" /> },
    { z: scene.b.z, node: <Figure key="b" a={scene.b} kit={KITS.b} name={names[1]} num="10" /> },
    { z: scene.ball.z + (scene.ball.h > 0.2 ? 0 : 0), node: <Ball key="ball" b={scene.ball} /> },
  ].sort((x, y) => x.z - y.z);
  return (
    <g>
      <GoalView i={0} shakeKey={scene.netKey[0]} />
      <GoalView i={1} shakeKey={scene.netKey[1]} />
      {items.map(i => i.node)}
    </g>
  );
};

// ---------------- الخلفية الثابتة ----------------

const rand = (n: number) => { const x = Math.sin(n * 91.7 + 13.3) * 43758.5453; return x - Math.floor(x); };
const CROWD_COLORS = ['#ddb455', '#6f9bf5', '#cfd9f5', '#2f6fd6', '#f6e2a8', '#9fb2e3', '#c43a4d'];

/** الجمهور: ستة صفوف تتمايل (ستة عناصر متحركة فقط) لخفة الأداء على الأجهزة الضعيفة. */
const Crowd: React.FC = () => {
  const rows: React.ReactNode[] = [];
  let n = 0;
  for (let row = 0; row < 6; row++) {
    const dots: React.ReactNode[] = [];
    const y = 40 + row * 19;
    const count = 46 - row;
    for (let i = 0; i < count; i++) {
      const x = 12 + (i + (row % 2) * 0.5) * (976 / count);
      const c = CROWD_COLORS[Math.floor(rand(n) * CROWD_COLORS.length)];
      dots.push(
        <g key={n}>
          <rect x={x - 6} y={y + 3} width="12" height="11" rx="4" fill={c} opacity="0.9" />
          <circle cx={x} cy={y} r="5.2" fill="#e8c9a6" opacity="0.95" />
          <path d={`M${x - 5.2} ${y - 1} Q${x} ${y - 8} ${x + 5.2} ${y - 1}`} fill="#2a1a10" opacity="0.8" />
        </g>,
      );
      n++;
    }
    rows.push(<g key={row} className="crowd-row" style={{ animationDelay: `${(row * 0.23).toFixed(2)}s` }}>{dots}</g>);
  }
  return <g>{rows}</g>;
};

const Flags: React.FC = () => (
  <g>
    {Array.from({ length: 13 }, (_, i) => {
      const x = 40 + i * 76 + (i % 2) * 14;
      const y = 62 + (i % 3) * 18;
      const c = i % 3 === 0 ? '#ddb455' : i % 3 === 1 ? '#2f6fd6' : '#ffffff';
      return (
        <g key={i} className="flag-wave" style={{ animationDelay: `${(i % 5) * 0.18}s`, transformOrigin: `${x}px ${y + 22}px` }}>
          <line x1={x} y1={y - 8} x2={x} y2={y + 28} stroke="#cfd9f5" strokeWidth="2" />
          <path d={`M${x} ${y - 8} q12 -5 24 0 t24 0 v18 q-12 5 -24 0 t-24 0 Z`} fill={c} stroke="#0b1838" strokeWidth="1" opacity="0.95" />
        </g>
      );
    })}
  </g>
);

const Floodlights: React.FC = () => (
  <g>
    {[[70, 24], [930, 24], [330, 14], [670, 14]].map(([x, y], i) => (
      <g key={i}>
        <polygon points={`${x - 26},${y + 14} ${x + 26},${y + 14} ${x + (x < 500 ? 150 : -150)},${300} ${x + (x < 500 ? -10 : 10)},${300}`} fill="#fff6dc" opacity="0.045" />
        <rect x={x - 3} y={y} width="6" height="60" fill="#33406b" />
        {[-18, -6, 6, 18].map(dx => [0, 1].map(dy => <rect key={`${dx}-${dy}`} x={x + dx - 5} y={y - 14 + dy * 9} width="10" height="7" rx="2" fill="#fffbe8" />))}
        <circle cx={x} cy={y - 6} r="34" fill="url(#iso-glow)" />
      </g>
    ))}
  </g>
);

const AdBoards: React.FC = () => {
  const texts = ['SANABIL', 'صقور الكيمياء', 'مطياف الكتلة', 'الصف العاشر', 'النظائر', 'CHEMISTRY', 'أ. شهد نصير'];
  return (
    <g>
      {texts.map((t, i) => {
        const u0 = i * 15, u1 = u0 + 15;
        const a = project(u0, -1.4, 0), b = project(u1, -1.4, 0), c = project(u1, -1.4, 1.1), d = project(u0, -1.4, 1.1);
        const mid = project((u0 + u1) / 2, -1.4, 0.45);
        return (
          <g key={i}>
            <polygon points={`${a.x},${a.y} ${b.x},${b.y} ${c.x},${c.y} ${d.x},${d.y}`} fill={i % 2 ? '#1f3f99' : '#c8962e'} stroke="#0b1838" strokeWidth="1" />
            <text x={mid.x} y={mid.y} textAnchor="middle" dominantBaseline="central" fontSize="12" fontWeight="800" fill={i % 2 ? '#ffffff' : '#0b1838'} fontFamily="Cairo, sans-serif">{t}</text>
          </g>
        );
      })}
    </g>
  );
};

const Benches: React.FC = () => (
  <g>
    {[14, 74].map((u, i) => {
      const a = project(u, 73, 0), b = project(u + 20, 73, 0);
      const ra = project(u, 73, 2.6), rb = project(u + 20, 73, 2.6);
      return (
        <g key={i}>
          <polygon points={`${a.x},${a.y} ${b.x},${b.y} ${rb.x},${rb.y} ${ra.x},${ra.y}`} fill="#9fb2e3" opacity="0.16" stroke="#cfd9f5" strokeOpacity="0.5" />
          <rect x={a.x} y={a.y - 8} width={b.x - a.x} height="9" rx="3" fill="#1b2748" stroke="#33406b" />
          {Array.from({ length: 5 }, (_, k) => <circle key={k} cx={a.x + (k + 0.6) * ((b.x - a.x) / 5.2)} cy={a.y - 16} r="6.5" fill={i === 0 ? '#ddb455' : '#2f6fd6'} opacity="0.9" />)}
        </g>
      );
    })}
  </g>
);

const STRIPES = stripes();
const LINES = pitchLines();

/** الخلفية الثابتة؛ prop cheer يضاعف حركة الجمهور عند الأهداف. */
export const StadiumBackdrop = memo(function StadiumBackdrop({ cheer }: { cheer: boolean }) {
  const corner = (u: number, z: number) => { const p = project(u, z, 0); const q = project(u, z, 1.5); return <g key={`${u}${z}`}><line x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke="#fff" strokeWidth="1.6" /><path d={`M${q.x} ${q.y} l9 3 l-9 4 Z`} fill="#ddb455" /></g>; };
  return (
    <g>
      <defs>
        <linearGradient id="iso-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#050c24" /><stop offset="1" stopColor="#10234f" /></linearGradient>
        <linearGradient id="iso-grass-a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2f7a3c" /><stop offset="1" stopColor="#3b8f47" /></linearGradient>
        <linearGradient id="iso-grass-b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#276b34" /><stop offset="1" stopColor="#327d3d" /></linearGradient>
        <radialGradient id="iso-glow"><stop offset="0" stopColor="#fffbe8" stopOpacity="0.9" /><stop offset="1" stopColor="#fffbe8" stopOpacity="0" /></radialGradient>
        <linearGradient id="iso-vignette" x1="0" y1="0" x2="0" y2="1"><stop offset="0.7" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.4" /></linearGradient>
      </defs>
      <rect width={VB.w} height={VB.h} fill="url(#iso-sky)" />
      {/* المدرجات */}
      {Array.from({ length: 7 }, (_, i) => <rect key={i} x="0" y={24 + i * 19} width={VB.w} height="17" fill={i % 2 ? '#14285a' : '#0f1f48'} />)}
      <rect x="0" y="150" width={VB.w} height="22" fill="#0b1838" />
      <g className={cheer ? 'crowd-cheer' : ''}><Crowd /></g>
      <Flags />
      <Floodlights />
      <AdBoards />
      {/* عشب الملعب */}
      <path d={`M${project(0, 0).x} ${project(0, 0).y} L${project(105, 0).x} ${project(105, 0).y} L${project(105, 68).x} ${project(105, 68).y} L${project(0, 68).x} ${project(0, 68).y} Z`} fill="url(#iso-grass-a)" />
      <path d={`M${project(-4, -2).x} ${project(-4, -2).y} L${project(109, -2).x} ${project(109, -2).y} L${project(109, 72).x} ${project(109, 72).y} L${project(-4, 72).x} ${project(-4, 72).y} Z`} fill="#1f5a2b" opacity="0.55" />
      {STRIPES.map((s, i) => <path key={i} d={s.d} fill={s.dark ? 'url(#iso-grass-b)' : 'url(#iso-grass-a)'} />)}
      {STRIPES.map((s, i) => s.dark ? <path key={`o${i}`} d={s.d} fill="#000" opacity="0.07" /> : null)}
      {LINES.map((d, i) => <path key={i} d={d} fill="none" stroke="#f7fbff" strokeWidth="2.4" strokeLinejoin="round" opacity="0.92" />)}
      {SPOTS.map(([u, z], i) => { const p = project(u, z); return <ellipse key={i} cx={p.x} cy={p.y} rx={3.6 * p.s} ry={1.5 * p.s} fill="#f7fbff" />; })}
      {corner(0, 0)}{corner(105, 0)}{corner(0, 68)}{corner(105, 68)}
      <Benches />
      <rect width={VB.w} height={VB.h} fill="url(#iso-vignette)" pointerEvents="none" />
      <text x="500" y="513" textAnchor="middle" fontSize="12" fill={GOLD} opacity="0.55" fontFamily="Cairo, sans-serif">منصة سنابل التعليمية · أ. شهد نصير</text>
    </g>
  );
});
