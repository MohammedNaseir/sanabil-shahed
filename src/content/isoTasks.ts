/**
 * مهام «مختبر النظائر ومطياف الكتلة» ونقاطها (للخادم والعميل معاً، دون محتوى الأسئلة).
 * المعرّف الكامل: iso.<لعبة>.<مهمة> مثل iso.clock.3 و iso.box.0 و iso.match.done.
 * تُرسل نقاط اللعبة عند إنهائها، ويمكن مسح نقاط لعبة واحدة بإعادتها (بادئة iso.<لعبة>.).
 */
export const ISO_GAME_TASKS = {
  clock: { ids: ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11'], max: 10 },
  box: { ids: ['0', '1', '2', '3'], max: 15 },
  balloon: { ids: ['0', '1', '2', '3', '4', '5'], max: 15 },
  match: { ids: ['done'], max: 30 },
  looks: { ids: ['done'], max: 20 },
} as const;

export type IsoGameKey = keyof typeof ISO_GAME_TASKS;
export const ISO_GAME_KEYS = Object.keys(ISO_GAME_TASKS) as IsoGameKey[];

export const isoTaskId = (game: string, local: string) => `iso.${game}.${local}`;
/** بادئة مهام لعبة واحدة (للمسح عند الإعادة). */
export const isoPrefix = (game: string) => `iso.${game}.`;

export function isoTaskTable(): Record<string, number> {
  const t: Record<string, number> = {};
  for (const k of ISO_GAME_KEYS) for (const id of ISO_GAME_TASKS[k].ids) t[isoTaskId(k, id)] = ISO_GAME_TASKS[k].max;
  return t;
}
