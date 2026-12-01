import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  BALLOON_QUESTIONS, BOX_QUESTIONS, CLOCK_ELEMENTS, CLOCK_QUESTIONS, MATCH_QUESTIONS, MATCH_ROUNDS, TIEBREAK_QUESTIONS,
  angleOfPosition, positionFromAngle,
} from '../src/labs/iso/data';
import { BASE_LOOK, CATALOG, LOOKS_QUESTIONS, LOOKS_SECONDS, STAGES } from '../src/labs/iso/looksData';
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

test('خبيرة المختبر: ستة أسئلة بمفتاحها المعتمد، وكل طالبة ثلاثة بالتناوب', () => {
  assert.equal(LOOKS_QUESTIONS.length, 6);
  assert.deepEqual(LOOKS_QUESTIONS.map(q => q.a), [2, 1, 2, 2, 2, 2]);
  assert.equal(LOOKS_SECONDS, 15);
  const owner = LOOKS_QUESTIONS.map((_, i) => i % 2);
  assert.deepEqual(owner, [0, 1, 0, 1, 0, 1]);
  assert.equal(owner.filter(x => x === 0).length, 3);
  assert.equal(STAGES.length, 3);
  // السؤال السادس: الرموز النووية بيانات منظّمة (أعلى/أسفل) والصحيح هو نظيران لعنصر واحد
  const q6 = LOOKS_QUESTIONS[5];
  const isotopePairs = q6.o.map(o => ('pair' in o ? o.pair : null)).map(p => !!p && p[0].sym === p[1].sym && p[0].Z === p[1].Z && p[0].A !== p[1].A);
  assert.deepEqual(isotopePairs, [false, false, true, false]);
  assert.ok(q6.o.every(o => 'pair' in o), 'خيارات السؤال السادس كلها أزواج رموز نووية');
});

test('خبيرة المختبر: كل الخيارات تصميمات مرئية بلا أخضر، والإطلالة الأساسية ضمن الكتالوج', () => {
  const hue = (hex: string) => {
    const n = parseInt(hex.slice(1), 16);
    const r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
    if (d < 0.08) return -1; // رمادي/أبيض
    const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return ((h * 60) + 360) % 360;
  };
  let colors = 0;
  for (const cat of Object.values(CATALOG)) {
    assert.ok(cat.opts.length >= 4, cat.label);
    for (const opt of cat.opts) for (const v of Object.values(opt)) {
      if (typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v)) {
        colors++;
        const h = hue(v);
        assert.ok(h === -1 || h < 75 || h > 165, `لون أخضر ${v} في ${cat.label}/${opt.n}`);
      }
    }
  }
  assert.ok(colors > 40);
  for (const [k, v] of Object.entries(BASE_LOOK)) {
    const cat = CATALOG[k as keyof typeof CATALOG];
    assert.ok(v === -1 ? cat.optional : v < cat.opts.length, k);
  }
});
