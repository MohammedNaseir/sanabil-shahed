/**
 * نتائج ألعاب «مختبر النظائر ومطياف الكتلة».
 * النقاط مهام iso.<لعبة>.<مهمة> في نظام مهام المنصة: تُرسل للخادم عند إنهاء اللعبة وتدخل لوحة الشرف،
 * و«إعادة اللعب» تمسح مهام تلك اللعبة فقط محلياً ومن الخادم (بادئة iso.<لعبة>.).
 * نتائج الألعاب المكتملة تبقى محفوظة عند التنقل بين الألعاب والعودة إليها.
 * أسماء اللاعبين وأهداف المباراة تُحفظ على الجهاز فقط (الأهداف مستقلة عن النقاط).
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import { readJSON, writeJSON } from '../../utils/storage';
import { ISO_GAME_TASKS, isoPrefix, isoTaskId } from '../../content/isoTasks';
import { useLab } from '../../engine/shared';
import { GAME_IDS, type GameId } from './data';
import { BASE_LOOK, type Look } from './looksData';

export interface GameResult { pts: number; correct: number; total: number }
export interface MatchSave { a: string; b: string; ga: number; gb: number; winner: 0 | 1 | null }
export interface LooksSave { names: [string, string]; correct: [number, number]; looks: [Look, Look]; unlocked: [[boolean, boolean, boolean], [boolean, boolean, boolean]] }
export interface IsoData { results: Partial<Record<GameId, GameResult>>; match: MatchSave | null; looks: LooksSave | null }

const keyFor = (scope: string) => `shhd_iso_v1:${scope}`;
const num = (n: unknown, max: number) => Math.max(0, Math.min(max, Math.floor(Number(n) || 0)));

function cleanMatch(raw: unknown): MatchSave | null {
  const m = (raw && typeof raw === 'object' ? raw : null) as Partial<MatchSave> | null;
  if (!m || typeof m.a !== 'string' || typeof m.b !== 'string') return null;
  return { a: m.a.slice(0, 24), b: m.b.slice(0, 24), ga: num(m.ga, 20), gb: num(m.gb, 20), winner: m.winner === 0 || m.winner === 1 ? m.winner : null };
}

function cleanLook(raw: unknown): Look {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Partial<Look>;
  const out = { ...BASE_LOOK };
  for (const k of Object.keys(out) as (keyof Look)[]) {
    const v = Number(r[k]);
    out[k] = Number.isInteger(v) && v >= -1 && v < 12 ? v : out[k];
  }
  return out;
}

function cleanLooks(raw: unknown): LooksSave | null {
  const m = (raw && typeof raw === 'object' ? raw : null) as Partial<LooksSave> | null;
  if (!m || !Array.isArray(m.names) || !Array.isArray(m.looks) || !Array.isArray(m.correct) || !Array.isArray(m.unlocked)) return null;
  const u = (x: unknown): [boolean, boolean, boolean] => { const a = Array.isArray(x) ? x : []; return [Boolean(a[0]), Boolean(a[1]), Boolean(a[2])]; };
  return {
    names: [String(m.names[0] ?? '').slice(0, 24), String(m.names[1] ?? '').slice(0, 24)],
    correct: [num(m.correct[0], 3), num(m.correct[1], 3)],
    looks: [cleanLook(m.looks[0]), cleanLook(m.looks[1])],
    unlocked: [u(m.unlocked[0]), u(m.unlocked[1])],
  };
}

export function useIsoState(scope: string) {
  const { tasks, award, resetTasks } = useLab();
  const key = keyFor(scope);
  const [match, setMatch] = useState<MatchSave | null>(() => cleanMatch(readJSON<{ match?: unknown }>(key, {}).match));
  /** يزيد عند إعادة لعبة فيُعاد تركيبها من الصفر. */
  const [looks, setLooks] = useState<LooksSave | null>(() => cleanLooks(readJSON<{ looks?: unknown }>(key, {}).looks));
  const [resets, setResets] = useState<Record<GameId, number>>({ clock: 0, box: 0, balloon: 0, match: 0, looks: 0 });

  useEffect(() => { writeJSON(key, { match, looks }); }, [key, match, looks]);

  const data: IsoData = useMemo(() => {
    const results: IsoData['results'] = {};
    for (const id of GAME_IDS) {
      const ids = ISO_GAME_TASKS[id].ids as readonly string[];
      const vals = ids.map(i => tasks[isoTaskId(id, i)]);
      if (vals.some(v => v === undefined)) continue;
      const pts = vals.reduce<number>((a, v) => a + (v ?? 0), 0);
      results[id] = id === 'match'
        ? { pts, correct: 0, total: 6 }
        : id === 'looks'
        ? { pts, correct: looks ? looks.correct[0] + looks.correct[1] : 0, total: 6 }
        : { pts, correct: vals.filter(v => (v ?? 0) > 0).length, total: ids.length };
    }
    return { results, match, looks };
  }, [tasks, match, looks]);

  /** يسجّل نقاط لعبة (كل مهمة مرة واحدة)، مع نتيجة المباراة المحلية إن وُجدت. */
  const commit = useCallback((id: GameId, entries: Record<string, number>, m?: MatchSave) => {
    for (const [local, pts] of Object.entries(entries)) award(isoTaskId(id, local), pts);
    if (m) setMatch(m);
  }, [award]);

  const resetGame = useCallback((id: GameId) => {
    resetTasks?.(isoPrefix(id));
    if (id === 'match') setMatch(null);
    if (id === 'looks') setLooks(null);
    setResets(x => ({ ...x, [id]: x[id] + 1 }));
  }, [resetTasks]);

  const summary = useMemo(() => {
    const vals = Object.values(data.results);
    return {
      doneN: vals.length,
      points: vals.reduce((a, r) => a + (r?.pts ?? 0), 0),
      correct: vals.reduce((a, r) => a + (r?.correct ?? 0), 0),
    };
  }, [data]);

  const saveLooks = useCallback((l: LooksSave) => setLooks(l), []);

  return { data, summary, resets, commit, resetGame, saveLooks };
}

export type IsoApi = ReturnType<typeof useIsoState>;
