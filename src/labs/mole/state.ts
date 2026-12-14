/**
 * حالة مختبر المول: كل لعبة تحفظ تقدّمها الخاص على الجهاز (shhd_mole_v1:<نطاق الطالب>)
 * فيبقى عند العودة لقائمة الألعاب، ولا يُمسح إلا بزر «إعادة اللعبة».
 * النقاط مهام mole.<لعبة>.<مهمة> في نظام مهام المنصة (تُرسل للخادم وتدخل لوحة الشرف).
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { readJSON, writeJSON } from '../../utils/storage';
import { MOLE_GAME_TASKS, molePrefix, moleTaskId } from '../../content/moleTasks';
import { useLab } from '../../engine/shared';
import { MOLE_GAME_IDS, type MoleGameId } from './data';

type Saves = Partial<Record<MoleGameId, unknown>>;

const keyFor = (scope: string) => `shhd_mole_v1:${scope}`;

export function useMoleState(scope: string) {
  const { tasks, award, resetTasks } = useLab();
  const key = keyFor(scope);
  const saves = useRef<Saves>(readJSON<Saves>(key, {}) ?? {});
  /** يزيد عند إعادة لعبة فيُعاد تركيبها من الصفر. */
  const [resets, setResets] = useState<Record<string, number>>({});
  const [, bump] = useState(0);

  const load = useCallback((id: MoleGameId) => saves.current[id], []);
  const save = useCallback((id: MoleGameId, value: unknown) => {
    saves.current = { ...saves.current, [id]: value };
    writeJSON(key, saves.current);
    bump(x => x + 1);
  }, [key]);

  const award1 = useCallback((id: MoleGameId, local: string, pts: number) => award(moleTaskId(id, local), pts), [award]);

  const reset = useCallback((id: MoleGameId) => {
    resetTasks?.(molePrefix(id));
    const next = { ...saves.current };
    delete next[id];
    saves.current = next;
    writeJSON(key, next);
    setResets(x => ({ ...x, [id]: (x[id] ?? 0) + 1 }));
  }, [key, resetTasks]);

  const pointsOf = (id: MoleGameId) => (MOLE_GAME_TASKS[id].ids as readonly string[]).reduce((a, i) => a + (tasks[moleTaskId(id, i)] ?? 0), 0);
  const isDone = (id: MoleGameId) => (MOLE_GAME_TASKS[id].ids as readonly string[]).every(i => tasks[moleTaskId(id, i)] !== undefined);

  return {
    load, save, award: award1, reset, resets, pointsOf, isDone,
    total: MOLE_GAME_IDS.reduce((a, id) => a + pointsOf(id), 0),
    doneCount: MOLE_GAME_IDS.filter(isDone).length,
  };
}

export type MoleApi = ReturnType<typeof useMoleState>;

/** حالة لعبة واحدة محفوظة: تُقرأ عند الفتح (بعد التحقق من شكلها) وتُكتب عند كل تغيير. */
export function useSaved<T extends object>(api: MoleApi, id: MoleGameId, initial: () => T, valid: (v: T) => boolean) {
  const [state, setState] = useState<T>(() => {
    const raw = api.load(id) as T | undefined;
    try { if (raw && typeof raw === 'object' && valid(raw)) return raw; } catch { /* محفوظ تالف */ }
    return initial();
  });
  const first = useRef(true);
  const { save } = api;
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    save(id, state);
  }, [state, id, save]);
  return [state, setState] as const;
}
