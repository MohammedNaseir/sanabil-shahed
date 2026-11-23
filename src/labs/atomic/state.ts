/**
 * نتائج ألعاب «محطة الكتلة الذرية».
 * النقاط مهام ak.<لعبة>.<مهمة> في نظام مهام المنصة: تُرسل للخادم عند إنهاء اللعبة وتدخل لوحة الشرف،
 * ويؤدي «إعادة اللعبة من البداية» إلى مسح مهام تلك اللعبة فقط محلياً ومن الخادم (بادئة ak.<لعبة>.).
 * أسماء فريقي الكرة الطائرة ونتيجة آخر مباراة تُحفظ على الجهاز فقط.
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import { readJSON, writeJSON } from '../../utils/storage';
import { ATOMIC_GAME_TASKS, atomicPrefix, atomicTaskId } from '../../content/atomicTasks';
import { useLab } from '../../engine/shared';
import { GAME_IDS, type GameId } from './data';

export interface GameResult { pts: number; correct: number; total: number }
export interface VolleyMatch { a: string; b: string; ga: number; gb: number }
export interface AtomicData { results: Partial<Record<GameId, GameResult>>; match: VolleyMatch | null }

const keyFor = (scope: string) => `shhd_atomic_v1:${scope}`;
const num = (n: unknown, max: number) => Math.max(0, Math.min(max, Math.floor(Number(n) || 0)));

function cleanMatch(raw: unknown): VolleyMatch | null {
  const m = (raw && typeof raw === 'object' ? raw : null) as Partial<VolleyMatch> | null;
  if (!m || typeof m.a !== 'string' || typeof m.b !== 'string') return null;
  return { a: m.a.slice(0, 30), b: m.b.slice(0, 30), ga: num(m.ga, 20), gb: num(m.gb, 20) };
}

export function useAtomicState(scope: string) {
  const { tasks, award, resetTasks } = useLab();
  const key = keyFor(scope);
  const [match, setMatch] = useState<VolleyMatch | null>(() => cleanMatch(readJSON<{ match?: unknown }>(key, {}).match));
  /** يزيد عند إعادة لعبة فيُعاد تركيبها من الصفر. */
  const [resets, setResets] = useState<Record<GameId, number>>({ falcon: 0, box: 0, order: 0, factory: 0, volley: 0 });

  useEffect(() => { writeJSON(key, { match }); }, [key, match]);

  const data: AtomicData = useMemo(() => {
    const results: AtomicData['results'] = {};
    for (const id of GAME_IDS) {
      const ids = ATOMIC_GAME_TASKS[id].ids as readonly string[];
      const vals = ids.map(i => tasks[atomicTaskId(id, i)]);
      if (vals.some(v => v === undefined)) continue;
      const pts = vals.reduce<number>((a, v) => a + (v ?? 0), 0);
      results[id] = id === 'volley'
        ? { pts, correct: match ? match.ga + match.gb : 0, total: 6 }
        : { pts, correct: vals.filter(v => (v ?? 0) > 0).length, total: ids.length };
    }
    return { results, match };
  }, [tasks, match]);

  /** يسجّل نقاط لعبة عند إنهائها (كل مهمة مرة واحدة)، مع نتيجة المباراة المحلية إن وُجدت. */
  const commit = useCallback((id: GameId, entries: Record<string, number>, m?: VolleyMatch) => {
    for (const [local, pts] of Object.entries(entries)) award(atomicTaskId(id, local), pts);
    if (m) setMatch(m);
  }, [award]);

  const resetGame = useCallback((id: GameId) => {
    resetTasks?.(atomicPrefix(id));
    if (id === 'volley') setMatch(null);
    setResets(x => ({ ...x, [id]: x[id] + 1 }));
  }, [resetTasks]);

  const summary = useMemo(() => {
    const done = GAME_IDS.filter(id => data.results[id]);
    const vals = Object.values(data.results);
    return {
      done,
      doneN: done.length,
      allDone: done.length === GAME_IDS.length,
      firstFourDone: GAME_IDS.slice(0, 4).every(id => data.results[id]),
      points: vals.reduce((a, r) => a + (r?.pts ?? 0), 0),
      correct: vals.reduce((a, r) => a + (r?.correct ?? 0), 0),
    };
  }, [data]);

  return { data, summary, resets, commit, resetGame };
}

export type AtomicApi = ReturnType<typeof useAtomicState>;
