/**
 * نتائج ألعاب «محطة الكتلة الذرية» (محلية على جهاز الطالب، مرتبطة بهويته أو guest).
 * لكل لعبة نتيجتها المستقلة؛ وإعادة لعبة تمسح نتيجتها فقط (ونتيجة المباراة إن كانت الكرة الطائرة).
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import { readJSON, writeJSON } from '../../utils/storage';
import { GAME_IDS, type GameId } from './data';

export interface GameResult { pts: number; correct: number; total: number }
export interface VolleyMatch { a: string; b: string; ga: number; gb: number }
export interface AtomicData { results: Partial<Record<GameId, GameResult>>; match: VolleyMatch | null }

const keyFor = (scope: string) => `shhd_atomic_v1:${scope}`;
const num = (n: unknown, max: number) => Math.max(0, Math.min(max, Math.floor(Number(n) || 0)));

function clean(raw: unknown): AtomicData {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Partial<AtomicData>;
  const results: AtomicData['results'] = {};
  for (const id of GAME_IDS) {
    const x = r.results?.[id];
    if (x && typeof x === 'object') results[id] = { pts: num(x.pts, 1000), correct: num(x.correct, 50), total: num(x.total, 50) };
  }
  const m = r.match as Partial<VolleyMatch> | null | undefined;
  const match = m && typeof m.a === 'string' && typeof m.b === 'string'
    ? { a: m.a.slice(0, 30), b: m.b.slice(0, 30), ga: num(m.ga, 20), gb: num(m.gb, 20) } : null;
  return { results, match };
}

export function useAtomicState(scope: string) {
  const key = keyFor(scope);
  const [data, setData] = useState<AtomicData>(() => clean(readJSON<unknown>(key, {})));
  /** يزيد عند إعادة لعبة فيُعاد تركيبها من الصفر. */
  const [resets, setResets] = useState<Record<GameId, number>>({ falcon: 0, box: 0, order: 0, factory: 0, volley: 0 });

  useEffect(() => { writeJSON(key, data); }, [key, data]);

  const setResult = useCallback((id: GameId, r: GameResult, match?: VolleyMatch) => {
    setData(d => ({ results: { ...d.results, [id]: r }, match: match ?? d.match }));
  }, []);

  const resetGame = useCallback((id: GameId) => {
    setData(d => {
      const results = { ...d.results };
      delete results[id];
      return { results, match: id === 'volley' ? null : d.match };
    });
    setResets(x => ({ ...x, [id]: x[id] + 1 }));
  }, []);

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

  return { data, summary, resets, setResult, resetGame };
}

export type AtomicApi = ReturnType<typeof useAtomicState>;
