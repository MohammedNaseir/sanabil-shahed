import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  BOX_TERMS, EXPLAIN_QUESTIONS, LOOKS_CALCS, MATCH_CALCS, MOLE_GAME_IDS, ROPE_CALCS, WHEEL_QUESTIONS, feminine,
} from '../src/labs/mole/data';
import { BALL_R, GOAL, KEEPER_SPOTS, LINE_T, ballAt, isFullyIn, judgeFrame, keeperReaches, makeShot, type Shot } from '../src/labs/mole/shootout';
import { ropePosition, ropeWinner } from '../src/labs/mole/tugRules';
import { MOLE_GAME_TASKS, moleTaskTable } from '../src/content/moleTasks';

const right = (c: (typeof MATCH_CALCS)[number]) => c.parts.map(p => p.o[p.a]);

test('بنك المول: الأعداد ومفتاح العجلة كما اعتُمد', () => {
  assert.equal(WHEEL_QUESTIONS.length, 15);
  assert.deepEqual(WHEEL_QUESTIONS.map(q => q.a), [1, 1, 2, 1, 1, 1, 1, 0, 2, 1, 1, 1, 2, 3, 2]);
  for (const q of WHEEL_QUESTIONS) assert.equal(new Set(q.o).size, 4, q.q);
  assert.equal(BOX_TERMS.length, 6);
  assert.equal(new Set(BOX_TERMS.map(t => t.term)).size, 6);
  assert.equal(EXPLAIN_QUESTIONS.length, 6);
  for (const e of EXPLAIN_QUESTIONS) assert.equal(new Set([e.correct, ...e.wrong]).size, 3);
  assert.equal(MOLE_GAME_IDS.length, 6);
});

test('مسائل التحديات: ست لكل لعبة، دون تكرار بينها، والإجابة المؤشّرة تطابق المعتمدة', () => {
  for (const set of [MATCH_CALCS, LOOKS_CALCS, ROPE_CALCS]) {
    assert.equal(set.length, 6);
    for (const c of set) {
      for (const p of c.parts) assert.equal(new Set(p.o).size, 4, c.q);
      right(c).forEach((v, i) => assert.ok(c.answer[i].includes(v), `${c.q}: ${v} ≠ ${c.answer[i]}`));
    }
  }
  const all = [...MATCH_CALCS, ...LOOKS_CALCS, ...ROPE_CALCS].map(c => c.q);
  assert.equal(new Set(all).size, 18);
  assert.equal(MATCH_CALCS[3].parts.length, 1, 'القسم الأول فقط من السؤال الرابع');
  assert.equal(MATCH_CALCS[3].parts[0].o[MATCH_CALCS[3].parts[0].a], '58 غم/مول');
  assert.ok(MATCH_CALCS[3].q.includes('Mg(OH)₂'));
  for (const c of MATCH_CALCS) assert.equal(c.parts.length, 1);
});

test('القيم الحسابية صحيحة', () => {
  const NA = 6.023e23;
  assert.ok(Math.abs(0.4 * NA - 2.4092e23) < 1e18);
  assert.ok(Math.abs(1.2046e24 / NA - 2) < 1e-9);
  assert.ok(Math.abs(0.25 * NA * 2 - 3.0115e23) < 1e18);
  assert.equal(2 * (27) + 3 * (32 + 64) + 18 * 18, 666);
  assert.ok(Math.abs(0.3 * (40 + 71) - 33.3) < 1e-9);
  assert.ok(Math.abs(1.25 * 22.4 - 28) < 1e-9);
  assert.ok(Math.abs((8 / 16) * 22.4 - 11.2) < 1e-9);
});

test('صيغة المؤنث لا تغيّر معطيات المسألة', () => {
  for (const c of [...LOOKS_CALCS, ...ROPE_CALCS]) {
    const f = feminine(c.q);
    assert.ok(!/احسب(?!ي)/.test(f), f);
    assert.equal(f.replace(/احسبي/g, 'احسب'), c.q.replace(/احسبي/g, 'احسب'));
  }
  for (const c of LOOKS_CALCS) assert.ok(c.q.includes('احسبي'));
});

test('حكم المرمى: لا هدف من قائم أو عارضة أو خارج، والهدف فقط بعد عبور الكرة كلها', () => {
  assert.equal(judgeFrame({ x: 0, y: 1 }), 'inside');
  assert.equal(judgeFrame({ x: GOAL.halfW - BALL_R - 0.01, y: 1 }), 'inside');
  assert.equal(judgeFrame({ x: GOAL.halfW, y: 1 }), 'post');
  assert.equal(judgeFrame({ x: -GOAL.halfW - BALL_R, y: 1 }), 'post');
  assert.equal(judgeFrame({ x: 0, y: GOAL.h }), 'bar');
  assert.equal(judgeFrame({ x: 5.4, y: 1 }), 'wide');
  assert.equal(judgeFrame({ x: 0, y: 3.6 }), 'over');
  for (let x = -5.4; x <= 5.4; x += 0.45) for (let y = BALL_R; y <= 3.8; y += 0.3) for (let k = 0; k < KEEPER_SPOTS.length; k++) {
    const shot: Shot = makeShot({ x, y }, (k + 0.5) / KEEPER_SPOTS.length);
    let entered = false;
    for (let t = 0; t <= 1.0001; t += 0.01) if (isFullyIn(ballAt(shot, Math.min(1, t)))) entered = true;
    assert.equal(entered, shot.result === 'goal', `x=${x.toFixed(2)} y=${y.toFixed(2)} k=${k} ${shot.result}`);
    const atLine = ballAt(shot, LINE_T);
    assert.ok(!isFullyIn(atLine), 'لا يُحتسب والكرة على الخط');
    if (shot.result === 'save') assert.ok(keeperReaches(shot.keeper, shot.aim));
  }
});

test('شدّ الحبل: الخاطئة لا تحرّك، والفائز من بلغ خطوتين', () => {
  assert.equal(ropePosition([null, null, null, null, null, null]), 0);
  assert.equal(ropePosition([true, false]), 1);
  assert.equal(ropePosition([false, true]), -1);
  assert.equal(ropePosition([true, true, true, true, true, true]), 0);
  assert.equal(ropeWinner(ropePosition([true, false, true, false, false, true])), null);
  assert.equal(ropeWinner(ropePosition([true, false, true, false, true, true])), 0);
  assert.equal(ropeWinner(ropePosition([false, true, false, true, false, false])), 1);
});

test('مهام المول: البادئات والنقاط', () => {
  const t = moleTaskTable();
  assert.equal(Object.values(t).reduce((a, b) => a + b, 0), 350);
  assert.equal(Object.keys(t).length, Object.values(MOLE_GAME_TASKS).reduce((a, g) => a + g.ids.length, 0));
});

test('العبارات التحفيزية: صحيحة وخاطئة ومؤنثة، ولا تتكرر العبارة نفسها مرتين متتاليتين', async () => {
  const { CHEERS, pickCheer } = await import('../src/labs/mole/cheers');
  assert.ok(CHEERS.ok.includes('أحسنت يا صقر! تفاعلك الكيميائي في الاتجاه الصحيح! 🦅'));
  assert.ok(CHEERS.no.includes('لا بأس يا صقر، أعد ترتيب أفكارك! 🦅'));
  let prev = '';
  for (let i = 0; i < 40; i++) {
    const ok = i % 3 !== 0;
    const t = pickCheer(ok, i % 2 === 0, () => 0);
    assert.ok((ok ? [...CHEERS.ok, ...CHEERS.okF] : [...CHEERS.no, ...CHEERS.noF]).includes(t));
    assert.notEqual(t, prev);
    prev = t;
  }
});

test('المؤقت في شدّ الحبل وحده (40 ثانية)، والألعاب الأخرى بلا مؤقت', async () => {
  const { ROPE_SECONDS, MOLE_GAMES } = await import('../src/labs/mole/data');
  assert.equal(ROPE_SECONDS, 40);
  for (const g of MOLE_GAMES) {
    assert.ok(g.hook.length > 0 && g.hook.length < 70, g.id);
    if (g.id !== 'rope') assert.ok(!/ثانية/.test(g.badge), g.id);
  }
  assert.equal(new Set(MOLE_GAMES.map(g => g.hook)).size, 6);
});

test('الملعب: التسديدة تبدأ من علامة الجزاء وتنتهي داخل الشباك للمرميين', async () => {
  const { goalToWorld, L, G } = await import('../src/labs/mole/Stadium');
  const shot = makeShot({ x: 0, y: 1 }, 0);
  for (const side of [0, 1] as const) {
    const start = goalToWorld(side, ballAt(shot, 0));
    assert.ok(Math.abs(Math.abs(start.X) - (L - G * 8)) < 1e-9);
    const end = goalToWorld(side, ballAt({ ...shot, result: 'goal' }, 1));
    assert.ok(Math.abs(end.X) > L, 'الكرة خلف خط المرمى');
  }
});
