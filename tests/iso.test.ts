import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  BALLOON_QUESTIONS, BOX_QUESTIONS, CLOCK_ELEMENTS, CLOCK_QUESTIONS, MATCH_QUESTIONS, MATCH_ROUNDS, TIEBREAK_QUESTIONS,
  angleOfPosition, positionFromAngle,
} from '../src/labs/iso/data';
import { PITCH, POSTS, isInsideGoal, pickOutcome, planShot, project } from '../src/labs/iso/pitch';

test('ساعة الكيمياء: 12 عنصرًا من H إلى Mg بالتسلسل الصحيح، والسؤال n يرتبط بالموقع n', () => {
  assert.deepEqual(CLOCK_ELEMENTS.map(e => e.sym), ['H', 'He', 'Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne', 'Na', 'Mg']);
  assert.deepEqual(CLOCK_ELEMENTS.map(e => e.pos), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  assert.equal(CLOCK_QUESTIONS.length, 12);
  // مفتاح الإجابات كما ورد في الملف: ب ب ... (فهرس الخيار الصحيح لكل سؤال)
  assert.deepEqual(CLOCK_QUESTIONS.map(q => q.a), [1, 2, 1, 2, 3, 1, 1, 1, 2, 2, 2, 0]);
});

test('زاوية عقرب الدقائق ↔ موقع العنصر: كل موقع يُقرأ من زاويته تمامًا (وبانحراف صغير)', () => {
  for (let p = 1; p <= 12; p++) {
    const a = angleOfPosition(p);
    assert.equal(positionFromAngle(a), p, `موقع ${p}`);
    assert.equal(positionFromAngle(a + 360 * 5), p, 'بعد دورات كاملة');
    assert.equal(positionFromAngle(a + 12), p, 'انحراف صغير');
    assert.equal(positionFromAngle(a - 12), p);
  }
  assert.equal(angleOfPosition(12), 0);
  assert.equal(positionFromAngle(0), 12);
  assert.equal(positionFromAngle(30), 1);
  assert.equal(positionFromAngle(120), 4, 'Be عند الرابعة');
});

test('الصناديق والبالونات: نصوص الأصل وعددها ومفاتيح الإجابة', () => {
  assert.equal(BOX_QUESTIONS.length, 4);
  assert.deepEqual(BOX_QUESTIONS.map(q => q.o[q.a]), ['النظائر', 'جهاز مطياف الكتلة', 'معدل الكتلة الذرية', 'العدد الكتلي']);
  for (const q of BOX_QUESTIONS) assert.equal(new Set(q.o).size, 4);
  assert.equal(BALLOON_QUESTIONS.length, 6);
  for (const q of BALLOON_QUESTIONS) {
    assert.equal(new Set([q.correct, ...q.wrong]).size, 4, 'أربع إجابات مختلفة');
    assert.ok(!q.wrong.includes(q.correct));
  }
});

test('مباراة الصقور: ستة أسئلة صح/خطأ بالتوزيع المطلوب، وأسئلة الترجيح منفصلة', () => {
  assert.equal(MATCH_ROUNDS.length, 3);
  assert.deepEqual(MATCH_QUESTIONS.map(q => q.a), [true, false, true, true, true, false]);
  assert.equal(MATCH_QUESTIONS.length, 6);
  const main = new Set(MATCH_QUESTIONS.map(q => q.q));
  for (const t of TIEBREAK_QUESTIONS) assert.ok(!main.has(t.q), 'سؤال الترجيح ليس من الستة');
});

test('خطة التسديد: الهدف داخل القائمين وتحت العارضة وخلف الخط، والتصدي والخارج ليسا كذلك', () => {
  for (const goalU of [0, PITCH.L]) {
    for (const side of [1, -1] as const) {
      const goal = planShot(goalU, 'goal', side);
      assert.ok(isInsideGoal(goalU, goal.end), `هدف ${goalU} ${side}`);
      assert.ok(Math.abs(goal.keeper.z - goal.end.z) > 3, 'الحارس يغوص بعيدًا عن الكرة');
      const save = planShot(goalU, 'save', side);
      assert.ok(!isInsideGoal(goalU, save.end), 'التصدي: الكرة لا تعبر الخط');
      assert.ok(Math.abs(save.keeper.z - save.end.z) < 0.5, 'الحارس عند الكرة');
      const wide = planShot(goalU, 'wide', side);
      assert.ok(!isInsideGoal(goalU, wide.end));
      assert.ok(wide.end.z < POSTS.z1 || wide.end.z > POSTS.z2, 'الكرة الخارجة خارج القائمين');
    }
  }
  assert.equal(pickOutcome(0.1), 'goal');
  assert.equal(pickOutcome(0.7), 'save');
  assert.equal(pickOutcome(0.95), 'wide');
});

test('الإسقاط المنظوري: الخط القريب أعرض وأسفل من البعيد، والارتفاع يرفع النقطة', () => {
  const far = project(52.5, 0), near = project(52.5, 68);
  assert.ok(near.y > far.y && near.s > far.s);
  const l = project(0, 34), r = project(105, 34);
  assert.ok(r.x > l.x);
  assert.ok(project(10, 34, 2).y < project(10, 34, 0).y);
});
