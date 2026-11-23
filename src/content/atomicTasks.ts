/**
 * مهام «محطة الكتلة الذرية» ونقاطها (للخادم والعميل معاً، دون محتوى الأسئلة).
 * المعرّف الكامل: ak.<لعبة>.<مهمة> مثل ak.falcon.2 و ak.factory.p3a و ak.volley.done.
 * تُرسل نقاط اللعبة عند إنهائها، ويمكن مسح نقاط لعبة واحدة بإعادتها (بادئة ak.<لعبة>.).
 */
export const ATOMIC_GAME_TASKS = {
  falcon: { ids: ['0', '1', '2', '3', '4'], max: 10 },
  box: { ids: ['0', '1'], max: 20 },
  order: { ids: ['0', '1', '2'], max: 20 },
  factory: { ids: ['p1', 'p2', 'p3a', 'p3b'], max: 20 },
  volley: { ids: ['done'], max: 30 },
} as const;

export type AtomicGameKey = keyof typeof ATOMIC_GAME_TASKS;
export const ATOMIC_GAME_KEYS = Object.keys(ATOMIC_GAME_TASKS) as AtomicGameKey[];

export const atomicTaskId = (game: string, local: string) => `ak.${game}.${local}`;
/** بادئة مهام لعبة واحدة (للمسح عند الإعادة). */
export const atomicPrefix = (game: string) => `ak.${game}.`;

const FACTORY_MAX: Record<string, number> = { p1: 20, p2: 20, p3a: 10, p3b: 10 };

export function atomicTaskTable(): Record<string, number> {
  const t: Record<string, number> = {};
  for (const k of ATOMIC_GAME_KEYS) {
    const g = ATOMIC_GAME_TASKS[k];
    for (const id of g.ids) t[atomicTaskId(k, id)] = k === 'factory' ? FACTORY_MAX[id] : g.max;
  }
  return t;
}
