/** حساب موضع علامة الحبل والفائز (دوال صافية). النتائج بالترتيب: الفردية للطالب والزوجية للطالبة. */

/** الموضع بالخطوات: موجب نحو الطالب، سالب نحو الطالبة. الخاطئة أو غير المجابة لا تحرّك شيئًا. */
export function ropePosition(results: (boolean | null)[]) {
  return results.reduce<number>((pos, ok, i) => (ok ? pos + (i % 2 === 0 ? 1 : -1) : pos), 0);
}

/** 0 الطالب، 1 الطالبة، null لم تصل العلامة منطقة فوز (خطوتان). */
export function ropeWinner(pos: number): 0 | 1 | null {
  return pos >= 2 ? 0 : pos <= -2 ? 1 : null;
}
