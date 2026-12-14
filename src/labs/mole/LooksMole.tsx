/**
 * خبيرة المختبر | تحدّي الصقورات: اللعبة نفسها التي في مختبر النظائر (LooksGame) بمسائل المول 7–12،
 * بصيغة المؤنث، وبمهلة 60 ثانية لأن المسائل حسابية. التقدّم والإطلالات محفوظة، وبلا أصوات.
 */
import React from 'react';
import { LooksGame, type LooksSnap } from '../iso/Looks';
import { LOOKS_CALCS, MOLE_GAMES, TIE_TEXT } from './data';
import { MOLE_GAME_TASKS } from '../../content/moleTasks';
import type { MoleApi } from './state';
import { GoldBtn, MoleShell, QuietBtn, ReplayBtn, type NavProps } from './ui';

const META = MOLE_GAMES[4];
export const LOOKS_MOLE_SECONDS = 60;

const QUESTIONS = LOOKS_CALCS.map(c => ({
  q: c.q,
  options: c.parts[0].o.map((o, i) => <bdi key={i}>{o}</bdi>),
  a: c.parts[0].a,
  answer: <p>الإجابة الصحيحة: <bdi className="font-bold text-amber-200">{c.answer[0]}</bdi></p>,
}));

const validSnap = (v: LooksSnap) =>
  ['setup', 'ready', 'ask', 'feedback', 'dress', 'final'].includes(v.phase) && v.qi >= 0 && v.qi < QUESTIONS.length &&
  v.names.length === 2 && v.looks.length === 2 && v.unl.length === 2 && v.answers.length === 2 && v.confirmed.length === 2;

export const LooksMole: React.FC<NavProps & { api: MoleApi; onReset: () => void }> = ({ api, onHub, onExit, onReset }) => {
  const raw = api.load('looks') as LooksSnap | undefined;
  let snapshot: LooksSnap | null = null;
  try { if (raw && validSnap(raw)) snapshot = raw; } catch { /* محفوظ تالف */ }
  return (
    <LooksGame
      questions={QUESTIONS}
      seconds={LOOKS_MOLE_SECONDS}
      tieText={TIE_TEXT}
      how={META.how}
      rounds
      saved={null}
      done={false}
      snapshot={snapshot}
      onSnapshot={v => api.save('looks', v)}
      onFinish={() => api.award('looks', 'done', MOLE_GAME_TASKS.looks.max)}
      finalActions={<>
        <GoldBtn onClick={onHub}>قائمة ألعاب المختبر</GoldBtn>
        <ReplayBtn onClick={onReset} />
        <QuietBtn onClick={onExit}>قائمة المختبرات</QuietBtn>
      </>}
      shell={children => (
        <MoleShell meta={META} points={api.pointsOf('looks')} onHub={onHub} onExit={onExit} onReset={onReset} silent>{children}</MoleShell>
      )}
    />
  );
};
