/**
 * لعبة «خبيرة المختبر | تحدّي إطلالة الصقورات»: أسئلة اللعبة (نصوص أ. شهد حرفياً)، ومراحل التنسيق وخياراتها.
 * كل الملابس واسعة وطويلة وغير محددة لشكل الجسم، ولا يُستخدم اللون الأخضر في أي خيار.
 */

// ---------------- الأسئلة ----------------

/** رمز نووي: العدد الكتلي أعلى يسار الرمز والعدد الذري أسفله مباشرة. */
export interface Nuc { A: number; Z: number; sym: string }

export type LooksOption = { text: string } | { pair: [Nuc, Nuc]; joiner: string };

export interface LooksQ {
  q: string;
  o: [LooksOption, LooksOption, LooksOption, LooksOption];
  a: number;
}

const T = (text: string): LooksOption => ({ text });
const P = (a: Nuc, b: Nuc): LooksOption => ({ pair: [a, b], joiner: 'و' });
const N = (A: number, Z: number, sym: string): Nuc => ({ A, Z, sym });

export const LOOKS_QUESTIONS: LooksQ[] = [
  {
    q: 'تتشابه نظائر العنصر الواحد في خواصها وسلوكها الكيميائي بسبب:',
    o: [T('تساوي عدد النيوترونات داخل أنويتها.'), T('تطابق كتلها الذرية وحجومها.'), T('تساوي عدد الإلكترونات وتطابق توزيعها الإلكتروني.'), T('وجودها بنفس نسبة الوفرة في الطبيعة.')],
    a: 2,
  },
  {
    q: 'أيٌّ من بنود نظرية دالتون الذرية أثبت اكتشافُ النظائر عدمَ دقته؟',
    o: [T('المادة تتكون من دقائق غير قابلة للتجزئة.'), T('ذرات العنصر الواحد متماثلة تماماً في كتلتها.'), T('التفاعلات الكيميائية تتضمن إعادة ترتيب الذرات.'), T('تتحد الذرات بنسب عددية بسيطة.')],
    a: 1,
  },
  {
    q: 'عند فحص عينة عنصر في مطياف الكتلة، ظهرت ثلاث قمم عند الكتل (24، 25، 26)، وكانت القمة عند الكتلة (24) هي الأعلى؛ نستنتج أن:',
    o: [T('النظير (26) هو الأكثر وفرة في الطبيعة.'), T('النظير (25) هو الأقل كتلة.'), T('النظير (24) هو الأكثر وفرة في الطبيعة.'), T('النظائر الثلاثة لها النسبة نفسها في الطبيعة.')],
    a: 2,
  },
  {
    q: 'نظيران لعنصر ما؛ إذا كان النظير الأول يحتوي على 17 بروتوناً، فإن النظير الثاني يحتوي حتماً على:',
    o: [T('17 نيوتروناً.'), T('18 بروتوناً.'), T('17 بروتوناً.'), T('35 نيوتروناً.')],
    a: 2,
  },
  {
    q: 'تسجيل الكتلة الذرية للكلور في الجدول الدوري كقيمة كسرية (35.5 u) يعود إلى:',
    o: [T('احتواء النواة على أجزاء وكسور من النيوترونات.'), T('فقدان جزء من كتلة الإلكترونات في التفاعل.'), T('أنها تمثل متوسط كتل النظائر بمراعاة نسبة وفرتها في الطبيعة.'), T('عدم دقة أجهزة قياس كتل الذرات.')],
    a: 2,
  },
  {
    q: 'أيٌّ من الأزواج الآتية يمثل نظيرين لذرة العنصر نفسه؟',
    o: [P(N(14, 6, 'X'), N(14, 7, 'Y')), P(N(40, 18, 'X'), N(40, 20, 'Y')), P(N(39, 19, 'X'), N(41, 19, 'X')), P(N(16, 8, 'X'), N(18, 9, 'Y'))],
    a: 2,
  },
];

/** كلمات السؤال السادس التي تُبرز بخط عريض (كما في النص الأصلي). */
export const Q6_BOLD = 'نظيرين لذرة العنصر نفسه';

export const LOOKS_SECONDS = 15;

export const LOOKS_PHRASES = {
  ok: 'إجابة صحيحة! أحسنتِ يا صقورة',
  no: 'ليست هذه المرة، تابعي التحدي!',
  timeout: 'انتهى الوقت! تابعي التحدي',
};

// ---------------- مراحل التنسيق ----------------

export type CatKey = 'jilbab' | 'hijab' | 'shoes' | 'bag' | 'acc' | 'extra' | 'coat' | 'goggles' | 'gloves' | 'touch';

export interface Look { jilbab: number; hijab: number; shoes: number; bag: number; acc: number; extra: number; coat: number; goggles: number; gloves: number; touch: number }

/** الإطلالة الأساسية: جلباب واسع وطويل ووشاح يغطي الشعر والرقبة. -1 = بلا. */
export const BASE_LOOK: Look = { jilbab: 0, hijab: 0, shoes: 0, bag: -1, acc: -1, extra: -1, coat: 0, goggles: 0, gloves: 0, touch: -1 };

export interface Opt { n: string; [k: string]: string | number | boolean | null }

export const CATALOG: Record<CatKey, { label: string; optional: boolean; opts: Opt[] }> = {
  jilbab: { label: 'الجلباب', optional: false, opts: [
    { n: 'كحلي ملكي', fill: '#1a2d6b', trim: '#ddb455', pat: 'band' },
    { n: 'أزرق ملكي', fill: '#2f5fcf', trim: '#f6e2a8', pat: 'dots' },
    { n: 'رمادي سماوي', fill: '#7f93bd', trim: '#ffffff', pat: 'stripes' },
    { n: 'رملي', fill: '#cdb892', trim: '#8a6a35', pat: 'border' },
    { n: 'بنفسجي داكن', fill: '#5a3f9a', trim: '#e6d8ff', pat: 'plain' },
    { n: 'وردي هادئ', fill: '#d9a3b8', trim: '#ffffff', pat: 'band' },
  ] },
  hijab: { label: 'الوشاح', optional: false, opts: [
    { n: 'أبيض', fill: '#f4f7ff', edge: '#c3cfee', pat: 'plain' },
    { n: 'ذهبي', fill: '#e9cd7e', edge: '#b98f35', pat: 'plain' },
    { n: 'سماوي منقّط', fill: '#97b9ff', edge: '#5f86d6', pat: 'dots' },
    { n: 'كحلي', fill: '#243b7c', edge: '#14224f', pat: 'plain' },
    { n: 'لافندر', fill: '#bfb0ee', edge: '#8d7ac9', pat: 'plain' },
    { n: 'وردي فاتح', fill: '#f1c7d3', edge: '#d596aa', pat: 'dots' },
  ] },
  shoes: { label: 'الحذاء', optional: false, opts: [
    { n: 'مسطح كحلي', fill: '#1a2d6b', accent: '#ddb455', style: 'flat' },
    { n: 'مسطح أبيض', fill: '#f4f7ff', accent: '#9fb2e3', style: 'flat' },
    { n: 'رياضي أبيض', fill: '#ffffff', accent: '#2f5fcf', style: 'sneaker' },
    { n: 'رياضي ذهبي', fill: '#ddb455', accent: '#ffffff', style: 'sneaker' },
    { n: 'بوت بني', fill: '#6a4a35', accent: '#b98f35', style: 'boot' },
    { n: 'باليه وردي', fill: '#e9b5c6', accent: '#ffffff', style: 'flat' },
  ] },
  bag: { label: 'الحقيبة', optional: true, opts: [
    { n: 'حقيبة كتف', fill: '#2f5fcf', accent: '#ddb455', kind: 'shoulder' },
    { n: 'حقيبة قماشية', fill: '#f4e9d0', accent: '#1a2d6b', kind: 'tote' },
    { n: 'حقيبة ظهر', fill: '#1a2d6b', accent: '#ddb455', kind: 'backpack' },
    { n: 'حقيبة صغيرة', fill: '#d9a3b8', accent: '#ffffff', kind: 'cross' },
    { n: 'محفظة يد', fill: '#ddb455', accent: '#1a2d6b', kind: 'clutch' },
  ] },
  acc: { label: 'الإكسسوار', optional: true, opts: [
    { n: 'ساعة يد', fill: '#ddb455', kind: 'watch' },
    { n: 'سوار', fill: '#6f9bf5', kind: 'bracelet' },
    { n: 'بروش', fill: '#ddb455', kind: 'brooch' },
    { n: 'عقد لؤلؤ', fill: '#fff7e0', kind: 'necklace' },
    { n: 'خاتم', fill: '#ddb455', kind: 'ring' },
    { n: 'دبوس وشاح', fill: '#6f9bf5', kind: 'pin' },
  ] },
  extra: { label: 'إضافات جمالية', optional: true, opts: [
    { n: 'دبوس صقر', fill: '#ddb455', kind: 'falcon' },
    { n: 'شارة الذرة', fill: '#6f9bf5', kind: 'atom' },
    { n: 'دلاية دورق', fill: '#97b9ff', kind: 'flask' },
    { n: 'نجمة ذهبية', fill: '#ddb455', kind: 'star' },
  ] },
  coat: { label: 'المعطف', optional: false, opts: [
    { n: 'أبيض كلاسيكي', trim: null, collar: null, cuff: null, emb: false },
    { n: 'حواف كحلية', trim: '#1a2d6b', collar: null, cuff: null, emb: false },
    { n: 'حواف ذهبية', trim: '#ddb455', collar: null, cuff: null, emb: false },
    { n: 'أساور زرقاء', trim: null, collar: null, cuff: '#2f5fcf', emb: false },
    { n: 'ياقة زرقاء', trim: null, collar: '#2f5fcf', cuff: null, emb: false },
    { n: 'مطرّز بالذرة', trim: '#6f9bf5', collar: null, cuff: null, emb: true },
  ] },
  goggles: { label: 'نظارات الحماية', optional: false, opts: [
    { n: 'شفافة', lens: '#cfe6ff', frame: '#ffffff' },
    { n: 'عدسات زرقاء', lens: '#6f9bf5', frame: '#ffffff' },
    { n: 'إطار ذهبي', lens: '#e8f2ff', frame: '#ddb455' },
    { n: 'إطار كحلي', lens: '#dfeaff', frame: '#1a2d6b' },
  ] },
  gloves: { label: 'القفازات', optional: false, opts: [
    { n: 'أزرق', fill: '#3d74e0' },
    { n: 'سماوي', fill: '#9cc2ff' },
    { n: 'أبيض', fill: '#f4f7ff' },
    { n: 'كحلي', fill: '#1f3a82' },
    { n: 'ذهبي', fill: '#e6c46a' },
  ] },
  touch: { label: 'لمسات المعطف', optional: true, opts: [
    { n: 'جيب أقلام', kind: 'pens' },
    { n: 'بطاقة اسم', kind: 'badge' },
    { n: 'شعار الذرة', kind: 'emblem' },
    { n: 'زر ذهبي', kind: 'button' },
  ] },
};

export interface Stage { id: 1 | 2 | 3; title: string; hint: string; cats: CatKey[] }

export const STAGES: Stage[] = [
  { id: 1, title: 'الإطلالة الأساسية', hint: 'اختاري الجلباب والوشاح والحذاء وجرّبي أكثر من تنسيق.', cats: ['jilbab', 'hijab', 'shoes'] },
  { id: 2, title: 'اللمسات الشخصية', hint: 'أضيفي حقيبة وإكسسوارًا وإضافة جمالية.', cats: ['bag', 'acc', 'extra'] },
  { id: 3, title: 'خبيرة المختبر', hint: 'ارتدي معطف المختبر والنظارات والقفازات ثم عاينّي إطلالتك.', cats: ['coat', 'goggles', 'gloves', 'touch'] },
];

export const SKINS = ['#f1d3b3', '#dcb48a'];
