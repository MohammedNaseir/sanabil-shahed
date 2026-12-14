/**
 * هندسة ركلات «مباراة الصقور بالكرة» وحكمها (دوال صافية يمكن اختبارها).
 * الإحداثيات بالمتر: x يمينًا ويسارًا (0 منتصف المرمى)، y الارتفاع، d البعد عن خط المرمى
 * (موجب أمام الخط، سالب خلفه داخل الشباك). الهدف = الكرة كلها تجاوزت الخط، بين القائمين وتحت العارضة.
 */
export const GOAL = { halfW: 4, h: 2.8, depth: 1.6, post: 0.09 };
export const BALL_R = 0.22;
export const SPOT_D = 8;

export type ShotResult = 'goal' | 'save' | 'post' | 'bar' | 'wide' | 'over';

export interface Aim { x: number; y: number }
export interface Keeper { x: number; y: number }
export interface Shot { aim: Aim; keeper: Keeper; result: ShotResult }

/** أماكن ارتماء الحارس: يسار/وسط/يمين × منخفض/مرتفع. */
export const KEEPER_SPOTS: Keeper[] = [
  { x: -2.5, y: 0.8 }, { x: -2.5, y: 2 }, { x: 0, y: 0.8 }, { x: 0, y: 2 }, { x: 2.5, y: 0.8 }, { x: 2.5, y: 2 },
];
const REACH = { x: 1.35, y: 0.95 };

export const clampAim = (a: Aim): Aim => ({ x: Math.max(-5.4, Math.min(5.4, a.x)), y: Math.max(BALL_R, Math.min(3.8, a.y)) });

/** حكم نقطة عبور الكرة لمستوى خط المرمى. */
export function judgeFrame(a: Aim): 'inside' | 'post' | 'bar' | 'wide' | 'over' {
  const ax = Math.abs(a.x);
  const outerW = GOAL.halfW + GOAL.post * 2;
  const outerH = GOAL.h + GOAL.post * 2;
  if (ax + BALL_R <= GOAL.halfW && a.y + BALL_R <= GOAL.h) return 'inside';
  // تلمس القائم
  if (ax + BALL_R > GOAL.halfW && ax - BALL_R < outerW && a.y - BALL_R < outerH) return 'post';
  // تلمس العارضة
  if (a.y + BALL_R > GOAL.h && a.y - BALL_R < outerH && ax - BALL_R < outerW) return 'bar';
  return ax - BALL_R >= outerW ? 'wide' : 'over';
}

export function keeperReaches(k: Keeper, a: Aim) {
  return Math.hypot((a.x - k.x) / REACH.x, (a.y - k.y) / REACH.y) <= 1;
}

export function makeShot(rawAim: Aim, r: number): Shot {
  const aim = clampAim(rawAim);
  const keeper = KEEPER_SPOTS[Math.min(KEEPER_SPOTS.length - 1, Math.floor(r * KEEPER_SPOTS.length))];
  const frame = judgeFrame(aim);
  const result: ShotResult = frame !== 'inside' ? frame : keeperReaches(keeper, aim) ? 'save' : 'goal';
  return { aim, keeper, result };
}

/** موضع الكرة خلال التسديدة (t من 0 إلى 1). تبلغ خط المرمى عند t = LINE_T في نقطة التصويب تمامًا. */
export const LINE_T = 0.72;

export function ballAt(shot: Shot, t: number): { x: number; y: number; d: number } {
  const { aim, result } = shot;
  const stopD = result === 'save' ? 0.55 : 0;
  if (t <= LINE_T) {
    const p = t / LINE_T;
    return { x: aim.x * p, y: BALL_R + (aim.y - BALL_R) * p + 0.55 * Math.sin(Math.PI * p), d: SPOT_D + (stopD - SPOT_D) * p };
  }
  const q = Math.min(1, (t - LINE_T) / (1 - LINE_T));
  const fall = (y: number) => Math.max(BALL_R, y * (1 - q * q));
  if (result === 'goal') return { x: aim.x * (1 - 0.06 * q), y: fall(aim.y), d: -(GOAL.depth - BALL_R) * Math.min(1, q * 1.6) };
  if (result === 'save') return { x: aim.x + Math.sign(aim.x || 1) * 2.2 * q, y: fall(aim.y + 0.3), d: stopD + 3.5 * q };
  if (result === 'post' || result === 'bar') {
    return { x: aim.x + (result === 'post' ? -Math.sign(aim.x) * 1.6 * q : 0), y: fall(aim.y + (result === 'bar' ? 0.4 : 0)), d: 4 * q };
  }
  // خارج المرمى: تمضي خلف الخط خارج الإطار
  return { x: aim.x * (1 + 0.15 * q), y: aim.y + (result === 'over' ? 0.5 * q : -aim.y * 0.6 * q), d: -(GOAL.depth + 0.6) * q };
}

/** هل تجاوزت الكرة خط المرمى بكاملها داخل الإطار في هذا الموضع؟ لا يُضاف هدف قبل تحقق هذا. */
export function isFullyIn(p: { x: number; y: number; d: number }) {
  return p.d <= -BALL_R && Math.abs(p.x) + BALL_R <= GOAL.halfW && p.y + BALL_R <= GOAL.h;
}

export const SHOT_TEXT: Record<ShotResult, string> = {
  goal: 'هدف!',
  save: 'لم تُسجّل هذه المحاولة: تصدّى الحارس للكرة.',
  post: 'لم تُسجّل هذه المحاولة: ارتدّت من القائم.',
  bar: 'لم تُسجّل هذه المحاولة: ارتدّت من العارضة.',
  wide: 'لم تُسجّل هذه المحاولة: مرّت بجانب المرمى.',
  over: 'لم تُسجّل هذه المحاولة: مرّت فوق المرمى.',
};
