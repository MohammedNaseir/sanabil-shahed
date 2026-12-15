/**
 * ملعب «مباراة الصقور» كاملًا بمنظور البث التلفزيوني: عشب أخضر مخطّط وخطوط بيضاء، مرميان لكلٍّ منهما حارسه،
 * لاعبان وحكم بصفارة، ومدرجات بجمهورين يشجّع كلٌّ فريقه، ولوحات إعلانية ولوحة نتيجة.
 * الإحداثيات بالمتر: X على طول الملعب (المرمى الأيمن عند +L)، Z نحو الكاميرا، Y الارتفاع.
 * فضاء المرمى في shootout.ts (x جانبي، y ارتفاع، d بُعد عن الخط) يُكبَّر بالمعامل G ليظهر المرمى كبيرًا.
 */
import React, { memo } from 'react';
import { GOAL, type Keeper } from './shootout';

export const L = 46;
const WZ = 28;
const F = 730;
const D0 = 80;
const CH = 47.4;
const HY = -70.4;
/** تكبير المرمى والكرة وأبعاد التسديد. */
export const G = 1.7;
const HUMAN = 5.4;
const BALL_VR = 0.7;
const GOLD = '#ddb455';
export const VIEW = { w: 1000, h: 540 };
const ASPECT = VIEW.h / VIEW.w;

export function wp(X: number, Y: number, Z: number) {
  const s = F / (D0 - Z);
  return { x: 500 + X * s, y: HY + (CH - Y) * s, s };
}
const P = (X: number, Y: number, Z: number) => { const q = wp(X, Y, Z); return `${q.x.toFixed(1)} ${q.y.toFixed(1)}`; };
const rand = (n: number) => { const v = Math.sin(n * 91.7 + 7.3) * 43758.5453; return v - Math.floor(v); };

/** side: 1 المرمى الأيمن (يهاجمه الفريق الأول)، 0 المرمى الأيسر (يهاجمه الفريق الثاني). */
export function goalToWorld(side: 0 | 1, p: { x: number; y: number; d: number }) {
  return side === 1 ? { X: L - G * p.d, Y: G * p.y, Z: G * p.x } : { X: -L + G * p.d, Y: G * p.y, Z: -G * p.x };
}

export interface Cam { x: number; y: number; w: number }
export const WIDE: Cam = { x: 0, y: 0, w: VIEW.w };
export function goalCam(side: 0 | 1): Cam {
  const c = wp((side ? 1 : -1) * (L - 8), 2, 0);
  const w = 480, h = w * ASPECT;
  return { x: Math.max(0, Math.min(VIEW.w - w, c.x - w / 2)), y: Math.max(0, Math.min(VIEW.h - h, c.y - h * 0.55)), w };
}
export const lerpCam = (a: Cam, b: Cam, k: number): Cam => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, w: a.w + (b.w - a.w) * k });

// ---------------- المدرجات والجمهور ----------------

const FAN_SKIN = ['#f1d3b3', '#d9a77c', '#b98257', '#e8c09a'];
const Crowd = memo(function Crowd({ cheer, teams }: { cheer: 0 | 1 | 'both' | null; teams: [string, string] }) {
  // النصف الأيمن لجمهور الفريق الأول (ذهبي)، والأيسر لجمهور الفريق الثاني (أزرق)
  const halves: { team: 0 | 1; x0: number; shirts: string[] }[] = [
    { team: 1, x0: 0, shirts: ['#2f6fd6', '#6f9bf5', '#1f3f99', '#e9eefb', '#4a7be6'] },
    { team: 0, x0: 500, shirts: ['#ddb455', '#f3d892', '#c8962e', '#fff6dc', '#e0ac42'] },
  ];
  return (
    <g>
      {halves.map(h => {
        const on = cheer === 'both' || cheer === h.team;
        return (
          <g key={h.team} className={on ? 'fans-cheer' : ''}>
            {Array.from({ length: 6 }, (_, row) => {
              const y = 78 + row * 23;
              return (
                <g key={row}>
                  <rect x={h.x0} y={y + 12} width="500" height="11" fill={row % 2 ? '#0c1a40' : '#10224f'} />
                  {Array.from({ length: 21 }, (_, i) => {
                    const x = h.x0 + 14 + i * 23.4 + (row % 2) * 11;
                    const n = h.team * 1000 + row * 40 + i;
                    const shirt = h.shirts[Math.floor(rand(n) * h.shirts.length)];
                    const skin = FAN_SKIN[Math.floor(rand(n + 0.5) * FAN_SKIN.length)];
                    const up = on && rand(n + 0.2) > 0.25;
                    return (
                      <g key={i} className="fan" style={{ animationDelay: `${(rand(n + 0.7) * 1.2).toFixed(2)}s` }}>
                        {up && <path d={`M${x - 6} ${y + 4} L${x - 10} ${y - 10} M${x + 6} ${y + 4} L${x + 10} ${y - 10}`} stroke={skin} strokeWidth="3.4" strokeLinecap="round" />}
                        <rect x={x - 7} y={y + 2} width="14" height="14" rx="5" fill={shirt} />
                        <circle cx={x} cy={y - 3} r="5.6" fill={skin} />
                        {rand(n + 0.9) > 0.55 && <path d={`M${x - 5.5} ${y - 5} Q${x} ${y - 12} ${x + 5.5} ${y - 5}`} fill="#20150d" />}
                      </g>
                    );
                  })}
                </g>
              );
            })}
            {/* أعلام ولافتة الفريق */}
            {[0.12, 0.5, 0.88].map((f, i) => {
              const x = h.x0 + 500 * f, y = 96 + (i % 2) * 40;
              const c = h.team === 0 ? GOLD : '#2f6fd6';
              return (
                <g key={i}>
                  <path d={`M${x} ${y + 40} V${y - 26}`} stroke="#cfd9f5" strokeWidth="2.4" />
                  <path className="fan-flag" style={{ animationDelay: `${i * 0.3}s` }} d={`M${x} ${y - 26} h34 l-6 10 l6 10 h-34 Z`} fill={c} stroke="#fff" strokeWidth="1.2" />
                </g>
              );
            })}
            <g transform={`translate(${h.x0 + 250} 60)`}>
              <rect x="-110" y="-15" width="220" height="27" rx="5" fill={h.team === 0 ? '#c8962e' : '#1f3f99'} stroke="#fff" strokeWidth="1.5" />
              <text y="5" textAnchor="middle" fontSize="15" fontWeight="800" fill={h.team === 0 ? '#0b1838' : '#fff'} fontFamily="Cairo, sans-serif">{h.team === 0 ? `يلا يا ${teams[0]}!` : `هيّا يا ${teams[1]}!`}</text>
            </g>
          </g>
        );
      })}
    </g>
  );
});

const Backdrop = memo(function Backdrop({ cheer, teams, score }: { cheer: 0 | 1 | 'both' | null; teams: [string, string]; score: [number, number] }) {
  return (
    <g>
      <defs>
        <linearGradient id="st-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#030817" /><stop offset="1" stopColor="#0e2050" /></linearGradient>
        <radialGradient id="st-glow"><stop offset="0" stopColor="#fffbe8" stopOpacity="0.95" /><stop offset="1" stopColor="#fffbe8" stopOpacity="0" /></radialGradient>
        <linearGradient id="st-grass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2b7a37" /><stop offset="1" stopColor="#1f5e2a" /></linearGradient>
      </defs>
      <rect width={VIEW.w} height={VIEW.h} fill="url(#st-sky)" />
      <rect y="66" width={VIEW.w} height="150" fill="#081333" />
      <Crowd cheer={cheer} teams={teams} />
      {[60, 940].map(x => <g key={x}><circle cx={x} cy="22" r="70" fill="url(#st-glow)" />{[-22, -8, 6, 20].map(dx => <rect key={dx} x={x + dx - 6} y="12" width="12" height="9" rx="2" fill="#fffbe8" />)}</g>)}
      {/* لوحة النتيجة */}
      <g fontFamily="Cairo, sans-serif" fontWeight="800">
        <rect x="330" y="4" width="340" height="66" rx="12" fill="#050d24" stroke={GOLD} strokeWidth="2.5" />
        <rect x="336" y="10" width="124" height="34" rx="7" fill="#1f3f99" />
        <rect x="540" y="10" width="124" height="34" rx="7" fill="#c8962e" />
        <text x="398" y="33" textAnchor="middle" fontSize="16" fill="#fff">{teams[1]}</text>
        <text x="602" y="33" textAnchor="middle" fontSize="16" fill="#0b1838">{teams[0]}</text>
        <text x="500" y="38" textAnchor="middle" fontSize="24" fill="#fff6dc" direction="ltr">{`${score[1]} - ${score[0]}`}</text>
        <text x="500" y="62" textAnchor="middle" fontSize="12.5" fill={GOLD}>مختبر المول والكتلة المولية · أ. شهد نصير</text>
      </g>
      {/* اللوحات الإعلانية */}
      <rect x="0" y="214" width={VIEW.w} height="34" fill="#0b1838" />
      {['SANABIL', 'صقور الكيمياء', 'المول', 'الكتلة المولية', 'أ. شهد نصير'].map((t, i) => (
        <g key={t}><rect x={i * 200 + 2} y="217" width="196" height="28" rx="3" fill={i % 2 ? '#1f3f99' : '#c8962e'} /><text x={i * 200 + 100} y="237" textAnchor="middle" fontSize="15" fontWeight="800" fill={i % 2 ? '#fff' : '#0b1838'} fontFamily="Cairo, sans-serif">{t}</text></g>
      ))}
      <rect y="248" width={VIEW.w} height={VIEW.h - 248} fill="url(#st-grass)" />
    </g>
  );
});

// ---------------- أرض الملعب ----------------

const Pitch = memo(function Pitch() {
  const stripes = [];
  const n = 14, x0 = -L - 8, x1 = L + 8, step = (x1 - x0) / n;
  for (let i = 0; i < n; i++) {
    const a = x0 + i * step, b = a + step;
    stripes.push(<path key={i} d={`M${P(a, 0, -WZ - 4)} L${P(b, 0, -WZ - 4)} L${P(b, 0, WZ + 30)} L${P(a, 0, WZ + 30)} Z`} fill={i % 2 ? '#2f8a3c' : '#38a047'} />);
  }
  const arc = (cx: number, cz: number, r: number, a0: number, a1: number) => {
    const pts = [];
    for (let k = 0; k <= 32; k++) { const a = a0 + ((a1 - a0) * k) / 32; pts.push(P(cx + r * Math.cos(a), 0, cz + r * Math.sin(a))); }
    return `M${pts.join(' L')}`;
  };
  const box = (sx: number, depth: number, half: number) => `M${P(sx * L, 0, -half)} L${P(sx * (L - depth), 0, -half)} L${P(sx * (L - depth), 0, half)} L${P(sx * L, 0, half)}`;
  const spot = L - G * 8;
  const lines = [
    `M${P(-L, 0, -WZ)} L${P(L, 0, -WZ)} L${P(L, 0, WZ)} L${P(-L, 0, WZ)} Z`,
    `M${P(0, 0, -WZ)} L${P(0, 0, WZ)}`,
    arc(0, 0, 9.15, 0, Math.PI * 2),
    box(1, 18, 21), box(-1, 18, 21), box(1, 6.5, 10.5), box(-1, 6.5, 10.5),
    arc(L, 0, 9.15, Math.PI - 0.93, Math.PI + 0.93).replace(/^M/, 'M'),
    arc(-L, 0, 9.15, -0.93, 0.93),
  ];
  return (
    <g>
      {stripes}
      <path d={lines.join(' ')} stroke="#f4f7ff" strokeWidth="2.6" fill="none" strokeLinejoin="round" opacity="0.95" />
      {[0, spot, -spot].map(x => { const p = wp(x, 0, 0); return <ellipse key={x} cx={p.x} cy={p.y} rx={0.5 * p.s} ry={0.22 * p.s} fill="#fff" />; })}
    </g>
  );
});

// ---------------- المرمى ----------------

const GW = GOAL.halfW * G, GH = GOAL.h * G, GD = GOAL.depth * G;

/** خلفية المرمى: الشباك (الخلفية والجانبية والسقف) والقائم البعيد والعارضة. */
const GoalBack: React.FC<{ side: 0 | 1; shake: number }> = ({ side, shake }) => {
  const gx = side ? L : -L, bx = gx + (side ? GD : -GD);
  const net: string[] = [];
  for (let i = 0; i <= 12; i++) { const z = -GW + (2 * GW * i) / 12; net.push(`M${P(bx, 0, z)} L${P(bx, GH * 0.9, z)} L${P(gx, GH, z)}`); }
  for (let j = 0; j <= 6; j++) {
    const y = (GH * 0.9 * j) / 6;
    net.push(`M${P(bx, y, -GW)} L${P(bx, y, GW)}`, `M${P(gx, y / 0.9, -GW)} L${P(bx, y, -GW)}`, `M${P(gx, y / 0.9, GW)} L${P(bx, y, GW)}`);
  }
  const post = (z: number) => `M${P(gx, 0, z)} L${P(gx, GH, z)}`;
  const w = 0.24 * wp(gx, 0, 0).s;
  return (
    <g>
      <g key={shake} className={shake ? 'net-shake' : ''} style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
        <path d={`M${P(bx, 0, -GW)} L${P(bx, GH * 0.9, -GW)} L${P(bx, GH * 0.9, GW)} L${P(bx, 0, GW)} Z`} fill="#0d2414" opacity="0.35" />
        <path d={net.join(' ')} stroke="#fff" strokeOpacity="0.55" strokeWidth="0.9" fill="none" />
      </g>
      <path d={`M${P(gx, 0, -GW)} L${P(gx, 0, GW)}`} stroke="#fff" strokeWidth="3.2" />
      <path d={`${post(-GW)} M${P(gx, GH, -GW)} L${P(gx, GH, GW)}`} stroke="#0b1838" strokeWidth={w + 2.5} strokeLinecap="round" fill="none" />
      <path d={`${post(-GW)} M${P(gx, GH, -GW)} L${P(gx, GH, GW)}`} stroke="#fff" strokeWidth={w} strokeLinecap="round" fill="none" />
    </g>
  );
};
const NearPost: React.FC<{ side: 0 | 1 }> = ({ side }) => {
  const gx = side ? L : -L;
  const w = 0.26 * wp(gx, 0, GW).s;
  const d = `M${P(gx, 0, GW)} L${P(gx, GH, GW)}`;
  return <g strokeLinecap="round"><path d={d} stroke="#0b1838" strokeWidth={w + 2.5} /><path d={d} stroke="#fff" strokeWidth={w} /></g>;
};

// ---------------- الشخصيات ----------------

export interface Kit { shirt: string; trim: string; shorts: string; socks: string; skin: string; hair: string }

/** لاعب من الجانب: dir = 1 يتجه يمينًا. run: طور خطوات الجري، kick: -0.4 (تحضير) ← 1 (تسديد). */
const Footballer: React.FC<{
  X: number; Z: number; dir: 1 | -1; kit: Kit; run: number; moving: boolean; kick: number; celebrate: boolean; label?: string; labelColor?: string; gloves?: boolean; dive?: number; Y?: number;
}> = ({ X, Z, dir, kit, run, moving, kick, celebrate, label, labelColor = '#fff', gloves, dive = 0, Y = 0 }) => {
  const p = wp(X, Y, Z);
  const g = wp(X, 0, Z);
  const k = (p.s * HUMAN) / 100;
  const sw = moving ? Math.sin(run) * 32 : 0;
  const kickA = -kick * 72;
  const arms = celebrate || dive > 0.25;
  const leg = (rot: number, back: boolean) => (
    <g transform={`rotate(${rot} 0 -46)`} opacity={back ? 0.88 : 1}>
      <path d="M0 -46 L1 -6" stroke={kit.skin} strokeWidth="9" strokeLinecap="round" />
      <path d="M0.6 -24 L1 -6" stroke={kit.socks} strokeWidth="9.6" strokeLinecap="round" />
      <ellipse cx="4" cy="-3" rx="7.5" ry="3.6" fill="#0b1020" />
    </g>
  );
  const arm = (rot: number, back: boolean) => (
    <g transform={`rotate(${rot} 0 -74)`} opacity={back ? 0.88 : 1}>
      <path d={arms ? 'M0 -74 L4 -104' : 'M0 -74 L1 -50'} stroke={kit.skin} strokeWidth="6.5" strokeLinecap="round" />
      <path d={arms ? 'M0 -74 L1.6 -86' : 'M0 -74 L0.4 -64'} stroke={kit.shirt} strokeWidth="8" strokeLinecap="round" />
      {gloves && <circle cx={arms ? 4.5 : 1} cy={arms ? -106 : -48} r="5" fill="#f1d34a" stroke="#0b1838" strokeWidth="1.2" />}
    </g>
  );
  return (
    <g>
      <ellipse cx={g.x} cy={g.y} rx={20 * k} ry={4.5 * k} fill="#000" opacity={0.32 - Math.min(0.2, Y * 0.04)} />
      <g transform={`translate(${p.x} ${p.y}) rotate(${dive * 70 * -dir})`}>
        <g className={celebrate ? 'celebrate-hop' : ''}>
          <g transform={`scale(${k * dir} ${k})`}>
            {arm(arms ? -18 : sw, true)}
            {leg(-sw, true)}
            <rect x="-10" y="-52" width="20" height="13" rx="4" fill={kit.shorts} />
            <path d="M-11 -80 Q0 -84 11 -80 L10 -50 Q0 -47 -10 -50 Z" fill={kit.shirt} />
            <path d="M-11 -80 Q0 -84 11 -80" stroke={kit.trim} strokeWidth="3" fill="none" />
            <path d="M6 -78 L8 -52" stroke={kit.trim} strokeWidth="2.4" opacity="0.8" />
            {leg(sw + (kick ? kickA : 0), false)}
            {arm(arms ? 18 : -sw, false)}
            <circle cx="2" cy="-89" r="11" fill={kit.skin} />
            <path d="M-9 -92 Q-6 -103 4 -101 Q13 -99 12 -90 Q8 -95 2 -94 Q-4 -92 -9 -92 Z" fill={kit.hair} />
            <circle cx="8.5" cy="-90" r="1.6" fill="#1b1410" />
            <path d={celebrate ? 'M6 -84 Q9 -80 12 -84' : 'M7 -83.5 H11'} stroke="#1b1410" strokeWidth="1.4" fill="none" strokeLinecap="round" />
          </g>
        </g>
      </g>
      {label && (
        <text x={p.x} y={p.y - 112 * k} textAnchor="middle" fontSize={Math.max(11, 15 * k)} fontWeight="800" fill={labelColor} stroke="#050d24" strokeWidth={Math.max(3, 4 * k)} paintOrder="stroke" fontFamily="Cairo, sans-serif">{label}</text>
      )}
    </g>
  );
};

/** الحكم من الأمام: زيّ أسود بحواف ذهبية وصفارة فضية. */
const Referee: React.FC<{ whistle: string | null }> = ({ whistle }) => {
  const p = wp(1.5, 0, 12);
  const k = (p.s * HUMAN) / 100;
  const blow = whistle !== null;
  return (
    <g>
      <ellipse cx={p.x} cy={p.y} rx={16 * k} ry={4 * k} fill="#000" opacity="0.32" />
      <g transform={`translate(${p.x} ${p.y}) scale(${k})`}>
        <path d="M-6 -46 L-7 -5 M6 -46 L7 -5" stroke="#d9a77c" strokeWidth="8" strokeLinecap="round" />
        <path d="M-6.5 -22 L-7 -5 M6.5 -22 L7 -5" stroke="#111827" strokeWidth="8.6" strokeLinecap="round" />
        <ellipse cx="-8" cy="-2" rx="6" ry="3.4" fill="#0b1020" /><ellipse cx="8" cy="-2" rx="6" ry="3.4" fill="#0b1020" />
        <rect x="-12" y="-52" width="24" height="12" rx="4" fill="#111827" />
        <path d="M-13 -80 Q0 -85 13 -80 L12 -50 Q0 -47 -12 -50 Z" fill="#141a2b" />
        <path d="M-13 -80 Q0 -85 13 -80 M0 -82 V-50" stroke={GOLD} strokeWidth="2.4" fill="none" />
        {/* الذراع اليمنى: الصفارة إلى الفم، واليسرى مرفوعة */}
        <path d={blow ? 'M10 -77 L20 -70 L8 -88' : 'M11 -77 L14 -52'} stroke="#141a2b" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <path d={blow ? 'M-10 -77 L-20 -100' : 'M-11 -77 L-14 -52'} stroke="#141a2b" strokeWidth="7" strokeLinecap="round" fill="none" />
        <circle cx={blow ? -21 : -14} cy={blow ? -103 : -49} r="3.6" fill="#d9a77c" />
        <circle cx={blow ? 8 : 14} cy={blow ? -88 : -49} r="3.6" fill="#d9a77c" />
        <path d={blow ? 'M0 -80 L4 -84' : 'M0 -80 Q2 -70 4 -66'} stroke="#cfd9f5" strokeWidth="1" fill="none" />
        <rect x={blow ? 1 : 2} y={blow ? -88 : -68} width="7" height="4" rx="2" fill="#cfd9f5" stroke="#6b7280" strokeWidth="0.8" />
        <circle cx="0" cy="-90" r="11" fill="#d9a77c" />
        <path d="M-11 -92 Q-10 -103 0 -102 Q10 -103 11 -92 Q6 -97 0 -96 Q-6 -97 -11 -92 Z" fill="#2a1b10" />
        <circle cx="-4" cy="-90" r="1.5" fill="#1b1410" /><circle cx="4" cy="-90" r="1.5" fill="#1b1410" />
        {blow ? <ellipse cx="0" cy="-84" rx="2.2" ry="1.8" fill="#7a2a2a" /> : <path d="M-3 -84 Q0 -82 3 -84" stroke="#1b1410" strokeWidth="1.2" fill="none" />}
      </g>
      {blow && (
        <g transform={`translate(${p.x + 30 * k} ${p.y - 128 * k})`} fontFamily="Cairo, sans-serif" fontWeight="800">
          <rect x="-4" y="-20" width={Math.max(120, whistle!.length * 11 + 40)} height="30" rx="15" fill="#fff6dc" stroke={GOLD} strokeWidth="2" />
          <text x={Math.max(120, whistle!.length * 11 + 40) / 2 - 4} y="1" textAnchor="middle" fontSize="15" fill="#0b1838">♪ {whistle}</text>
        </g>
      )}
    </g>
  );
};

const Ball: React.FC<{ X: number; Y: number; Z: number; spin: number }> = ({ X, Y, Z, spin }) => {
  const p = wp(X, Y, Z), g = wp(X, 0, Z);
  const r = BALL_VR * p.s;
  return (
    <g>
      <ellipse cx={g.x} cy={g.y} rx={r} ry={r * 0.35} fill="#000" opacity={Math.max(0.1, 0.34 - Y * 0.04)} />
      <g transform={`translate(${p.x} ${p.y}) rotate(${spin})`}>
        <circle r={r} fill="#fff" stroke="#0b1838" strokeWidth="1" />
        <path d={`M0 ${-r * 0.5} L${r * 0.48} ${-r * 0.15} L${r * 0.3} ${r * 0.42} L${-r * 0.3} ${r * 0.42} L${-r * 0.48} ${-r * 0.15} Z`} fill="#0b1838" />
      </g>
    </g>
  );
};

// ---------------- المشهد ----------------

export interface Actor { X: number; Z: number; dir: 1 | -1; run: number; moving: boolean; kick: number; celebrate: boolean }
export interface KeeperPose { keeper: Keeper; dive: number }

export const KITS: [Kit, Kit] = [
  { shirt: '#ddb455', trim: '#0b1838', shorts: '#0f1f4d', socks: '#ddb455', skin: '#d9a77c', hair: '#20150d' },
  { shirt: '#2f6fd6', trim: '#fff', shorts: '#f4f7ff', socks: '#2f6fd6', skin: '#e8c09a', hair: '#2a1b10' },
];
/** حارس المرمى الأيسر (للفريق الأول) والأيمن (للفريق الثاني). */
const KEEPER_KITS: [Kit, Kit] = [
  { shirt: '#e07b2a', trim: '#0b1838', shorts: '#0b1838', socks: '#e07b2a', skin: '#d9a77c', hair: '#15110d' },
  { shirt: '#c43a4d', trim: '#fff', shorts: '#0b1838', socks: '#c43a4d', skin: '#b98257', hair: '#15110d' },
];

const CHANTS: [string[], string[]] = [['هــدف! ⚽', 'يا صقور الكيمياء!', 'أحسنت يا بطل!'], ['هــدف! ⚽', 'يا فرسان المول!', 'رائع يا بطل!']];

export const Stadium: React.FC<{
  cam: Cam;
  teams: [string, string];
  names: [string, string];
  score: [number, number];
  players: [Actor, Actor];
  keepers: [KeeperPose, KeeperPose];
  ball: { X: number; Y: number; Z: number; spin: number };
  shake: [number, number];
  cheer: 0 | 1 | 'both' | null;
  chantKey: number;
  whistle: string | null;
  label: string;
}> = ({ cam, teams, names, score, players, keepers, ball, shake, cheer, chantKey, whistle, label }) => {
  const keeperActor = (side: 0 | 1) => {
    const k = keepers[side];
    const loc = { x: k.keeper.x * k.dive, y: 0, d: 0.35 };
    const w = goalToWorld(side, loc);
    const lift = Math.max(0, (k.keeper.y - 1) * k.dive * G * 0.7);
    return { z: w.Z, node: <Footballer key={`k${side}`} X={w.X} Z={w.Z} Y={lift} dir={side ? -1 : 1} kit={KEEPER_KITS[side]} run={0} moving={false} kick={0} celebrate={false} gloves dive={k.dive * Math.sign(k.keeper.x || 0.0001) * (side ? 1 : -1)} /> };
  };
  const items: { z: number; node: React.ReactNode }[] = [
    keeperActor(0), keeperActor(1),
    ...players.map((a, i) => ({ z: a.Z, node: <Footballer key={`p${i}`} {...a} kit={KITS[i]} label={names[i]} labelColor={i ? '#9dbcff' : '#f3d892'} /> })),
    { z: ball.Z + 0.01, node: <Ball key="ball" {...ball} /> },
  ];
  items.sort((a, b) => a.z - b.z);
  const h = cam.w * ASPECT;
  return (
    <svg viewBox={`${cam.x.toFixed(1)} ${cam.y.toFixed(1)} ${cam.w.toFixed(1)} ${h.toFixed(1)}`} className="w-full h-auto block" role="img" aria-label={label}>
      <Backdrop cheer={cheer} teams={teams} score={score} />
      <Pitch />
      <GoalBack side={0} shake={shake[0]} />
      <GoalBack side={1} shake={shake[1]} />
      {items.map(i => i.node)}
      <NearPost side={0} />
      <NearPost side={1} />
      {ball.Z > GW && <Ball {...ball} />}
      <Referee whistle={whistle} />
      {cheer !== null && chantKey > 0 && ([0, 1] as const).filter(t => cheer === 'both' || cheer === t).map(t => (
        <g key={`${t}-${chantKey}`} fontFamily="Cairo, sans-serif" fontWeight="800">
          {CHANTS[t].map((c, i) => (
            <text key={c} className="chant" style={{ animationDelay: `${i * 0.35}s` }} x={(t === 0 ? 560 : 60) + i * 130 + 60} y={100 + (i % 2) * 44} textAnchor="middle" fontSize="20" fill={t === 0 ? '#fff6dc' : '#dbe7ff'} stroke="#050d24" strokeWidth="5" paintOrder="stroke">{c}</text>
          ))}
        </g>
      ))}
    </svg>
  );
};
