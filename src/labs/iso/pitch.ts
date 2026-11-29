/**
 * هندسة ملعب «مباراة الصقور»: مرجع 105 × 68 متراً بإسقاط منظوري يشبه كاميرا البث التلفزيوني من جانب الملعب.
 * الإحداثيات: u طول الملعب (0 = المرمى الأيسر، 105 = المرمى الأيمن)، z العرض (0 = الخط البعيد، 68 = الخط القريب)، h الارتفاع بالمتر.
 */
export const VB = { w: 1000, h: 540 };
export const PITCH = { L: 105, W: 68, GOAL_W: 7.32, GOAL_H: 2.44, GOAL_DEPTH: 2.2 };
export const POSTS = { z1: 34 - PITCH.GOAL_W / 2, z2: 34 + PITCH.GOAL_W / 2 };

const TOP_Y = 172;
const BOT_Y = 470;
const TOP_L = 218;
const TOP_R = 782;
const BOT_L = 36;
const BOT_R = 964;

export function project(u: number, z: number, h = 0) {
  const t = z / PITCH.W;
  const left = TOP_L + (BOT_L - TOP_L) * t;
  const right = TOP_R + (BOT_R - TOP_R) * t;
  const x = left + (right - left) * (u / PITCH.L);
  const s = 0.62 + 0.5 * t;
  const y = TOP_Y + (BOT_Y - TOP_Y) * t - h * 14 * s;
  return { x, y, s };
}

const pt = (u: number, z: number, h = 0) => {
  const p = project(u, z, h);
  return `${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
};
const poly = (pts: [number, number][], close = false) => `M${pts.map(([u, z]) => pt(u, z)).join(' L')}${close ? ' Z' : ''}`;
const arc = (cu: number, cz: number, r: number, from: number, to: number, n = 28): [number, number][] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = from + ((to - from) * i) / n;
    return [cu + r * Math.cos(a), cz + r * Math.sin(a)] as [number, number];
  });

/** خطوط الملعب الرسمية (مسارات SVG). */
export function pitchLines(): string[] {
  const { L, W } = PITCH;
  const lines: string[] = [];
  lines.push(poly([[0, 0], [L, 0], [L, W], [0, W]], true));            // الإطار
  lines.push(poly([[L / 2, 0], [L / 2, W]]));                          // خط المنتصف
  lines.push(poly(arc(L / 2, W / 2, 9.15, 0, Math.PI * 2, 48), true)); // دائرة المنتصف
  for (const side of [0, 1]) {
    const g = side === 0 ? 0 : L;
    const d = side === 0 ? 1 : -1;
    lines.push(poly([[g, 13.84], [g + d * 16.5, 13.84], [g + d * 16.5, 54.16], [g, 54.16]]));   // منطقة الجزاء
    lines.push(poly([[g, 24.84], [g + d * 5.5, 24.84], [g + d * 5.5, 43.16], [g, 43.16]]));     // منطقة المرمى
    const spot = g + d * 11;
    const a0 = Math.acos(5.5 / 9.15);
    lines.push(poly(arc(spot, W / 2, 9.15, side === 0 ? -a0 : Math.PI - a0, side === 0 ? a0 : Math.PI + a0)));  // قوس الجزاء
  }
  // أقواس الزوايا
  lines.push(poly(arc(0, 0, 1.2, 0, Math.PI / 2, 8)), poly(arc(L, 0, 1.2, Math.PI / 2, Math.PI, 8)));
  lines.push(poly(arc(0, W, 1.2, -Math.PI / 2, 0, 8)), poly(arc(L, W, 1.2, Math.PI, Math.PI * 1.5, 8)));
  return lines;
}

/** نقاط (بقع) المنتصف والجزاء. */
export const SPOTS: [number, number][] = [[52.5, 34], [11, 34], [94, 34]];

/** أشرطة قص العشب (مضلعات). */
export function stripes(): { d: string; dark: boolean }[] {
  const n = 15;
  return Array.from({ length: n }, (_, i) => {
    const u0 = (PITCH.L / n) * i;
    const u1 = (PITCH.L / n) * (i + 1);
    return { d: poly([[u0, 0], [u1, 0], [u1, PITCH.W], [u0, PITCH.W]], true), dark: i % 2 === 0 };
  });
}

// ---------------- خطة التسديدة ----------------

export type ShotOutcome = 'goal' | 'save' | 'wide';

export interface ShotPlan {
  outcome: ShotOutcome;
  /** نقطة نهاية مسار الكرة (u, z, h). */
  end: { u: number; z: number; h: number };
  /** نقطة وقوف الحارس النهائية على z، وزاوية انبطاحه. */
  keeper: { z: number; dive: number };
  /** اتجاه التسديدة جهة الحارس (+1 نحو z الأكبر). */
  side: 1 | -1;
}

/** يحدد مسار الكرة وحركة الحارس لكل نتيجة؛ الهدف داخل القائمين وتحت العارضة دائماً، والخارج خارج القائمين. */
export function planShot(goalU: number, outcome: ShotOutcome, side: 1 | -1): ShotPlan {
  const inward = goalU === 0 ? 1 : -1; // الاتجاه من خط المرمى إلى داخل الملعب
  if (outcome === 'goal') {
    return { outcome, side, end: { u: goalU - inward * (PITCH.GOAL_DEPTH - 0.4), z: 34 + side * 3.1, h: 1.5 }, keeper: { z: 34 - side * 3.4, dive: -side * 68 } };
  }
  if (outcome === 'save') {
    return { outcome, side, end: { u: goalU + inward * 1.1, z: 34 + side * 2.4, h: 1.1 }, keeper: { z: 34 + side * 2.4, dive: side * 72 } };
  }
  return { outcome, side, end: { u: goalU - inward * 3.2, z: 34 + side * 6.4, h: 1.5 }, keeper: { z: 34 + side * 1.2, dive: side * 30 } };
}

/** هل تقع نقطة النهاية فعلاً داخل المرمى (بين القائمين وتحت العارضة وخلف الخط)؟ */
export function isInsideGoal(goalU: number, p: { u: number; z: number; h: number }) {
  const behind = goalU === 0 ? p.u < 0 : p.u > PITCH.L;
  return behind && p.z > POSTS.z1 && p.z < POSTS.z2 && p.h > 0 && p.h < PITCH.GOAL_H;
}

export function pickOutcome(r: number): ShotOutcome {
  return r < 0.62 ? 'goal' : r < 0.87 ? 'save' : 'wide';
}
