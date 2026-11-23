import { test } from 'node:test';
import assert from 'node:assert/strict';
import { closeTo, evaluate } from '../src/labs/atomic/calc';
import { FACTORY_PROBLEMS, ORDER_ITEMS, VOLLEY_QUESTIONS, BOX_ITEMS, matchesBox } from '../src/labs/atomic/data';

test('محلل مصنع الأرقام: الصيغة العلمية والكسور والأسس والأرقام العربية', () => {
  assert.ok(closeTo(evaluate('3×1.66×10^-24'), 4.98e-24, 0.001));
  assert.ok(closeTo(evaluate('3*1.66e-24'), 4.98e-24, 0.001));
  assert.equal(evaluate('48/12'), 4);
  assert.equal(evaluate('48÷24'), 2);
  assert.equal(evaluate('17.5 × 12'), 210);
  assert.equal(evaluate('٢٫٥'), 2.5);
  assert.equal(evaluate('2^3^2'), 512);
  assert.equal(evaluate('-3+5'), 2);
  for (const bad of ['', 'abc', '12 +', '(1+2', '1/0']) assert.ok(Number.isNaN(evaluate(bad)), bad);
});

test('إجابات مصنع الأرقام: كل جزء يُفحص على حدة بالتسامح المحدد', () => {
  const parts = FACTORY_PROBLEMS.flatMap(p => p.parts);
  assert.deepEqual(parts.map(p => p.id), ['p1', 'p2', 'p3a', 'p3b']);
  const get = (id: string) => parts.find(p => p.id === id)!;
  assert.ok(closeTo(evaluate('17.5×12'), get('p1').answer, get('p1').tol));
  assert.ok(!closeTo(evaluate('200'), get('p1').answer, get('p1').tol));
  assert.ok(closeTo(evaluate('2.58'), get('p2').answer, get('p2').tol));
  assert.ok(closeTo(evaluate('31/12'), get('p2').answer, get('p2').tol));
  assert.ok(!closeTo(evaluate('2.6'), get('p2').answer, get('p2').tol));
  assert.ok(closeTo(evaluate('48/12'), get('p3a').answer, 0) && !closeTo(evaluate('2'), get('p3a').answer, 0));
  assert.ok(closeTo(evaluate('48/24'), get('p3b').answer, 0) && !closeTo(evaluate('4'), get('p3b').answer, 0));
});

test('قطع التعليلات تعيد النص الأصلي كاملًا بالترتيب', () => {
  for (const it of ORDER_ITEMS) assert.equal(it.chunks.join(' '), it.full);
});

test('أسئلة الكرة الطائرة: ستة أسئلة بثلاث جولات والإجابة ضمن الخيارات', () => {
  assert.equal(VOLLEY_QUESTIONS.length, 6);
  assert.deepEqual(VOLLEY_QUESTIONS.map(q => q.round), [0, 0, 1, 1, 2, 2]);
  for (const q of VOLLEY_QUESTIONS) { assert.equal(new Set(q.o).size, 4); assert.ok(q.a >= 0 && q.a < 4); }
});

test('مطابقة مصطلحات صندوق الأسرار تقبل الصيغ الصحيحة وترفض غيرها', () => {
  const [u, c12] = BOX_ITEMS;
  for (const ok of ['وحدة الكتل الذرية', 'وحدة الكتل الذرية (u)', 'u', 'وَحْدَةُ الكُتَلِ الذَّرِّيَّةِ']) assert.ok(matchesBox(ok, u), ok);
  for (const no of ['', 'نظير الكربون-12', 'وحدة', 'كتلة']) assert.ok(!matchesBox(no, u), no);
  for (const ok of ['نظير الكربون-12', 'نظير الكربون 12', 'نظير الكربون ١٢']) assert.ok(matchesBox(ok, c12), ok);
  for (const no of ['نظير الكربون', 'وحدة الكتل الذرية', 'كربون']) assert.ok(!matchesBox(no, c12), no);
});
