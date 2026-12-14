/**
 * مهام «مختبر المول والكتلة المولية» ونقاطها (للخادم والعميل معًا، دون محتوى الأسئلة).
 * المعرّف الكامل: mole.<لعبة>.<مهمة> مثل mole.wheel.3 و mole.rope.done.
 * يمكن مسح نقاط لعبة واحدة بإعادتها (بادئة mole.<لعبة>.).
 */
const seq = (n: number) => Array.from({ length: n }, (_, i) => String(i));

export const MOLE_GAME_TASKS = {
  wheel: { ids: seq(15), max: 10 },
  box: { ids: seq(6), max: 10 },
  balloon: { ids: seq(6), max: 10 },
  match: { ids: ['done'], max: 30 },
  looks: { ids: ['done'], max: 20 },
  rope: { ids: ['done'], max: 30 },
} as const;

export type MoleTaskGame = keyof typeof MOLE_GAME_TASKS;
export const moleTaskId = (game: string, local: string) => `mole.${game}.${local}`;
export const molePrefix = (game: string) => `mole.${game}.`;

export function moleTaskTable(): Record<string, number> {
  const t: Record<string, number> = {};
  for (const [game, { ids, max }] of Object.entries(MOLE_GAME_TASKS)) for (const id of ids) t[moleTaskId(game, id)] = max;
  return t;
}
