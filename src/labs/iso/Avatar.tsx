/**
 * شخصية «الصقورة»: رسم رقمي ناعم بطبقات SVG، كل ملابسها واسعة وطويلة وغير محددة لشكل الجسم:
 * جلباب واسع طويل بكمّين واسعين، ووشاح يغطي الشعر والرقبة والصدر، وحذاء. تُضاف الحقيبة والإكسسوارات في المرحلة 2،
 * ومعطف المختبر الأبيض والنظارات والقفازات في المرحلة 3. لا صور خارجية ولا لون أخضر.
 * المعاينة المصغّرة لكل خيار تُرسم بالشخصية نفسها مقصوصة على الجزء المعني، فتتطابق الصورة مع النتيجة.
 */
import React, { useId } from 'react';
import { CATALOG, SKINS, type Look, type Opt } from './looksData';

const GOLD = '#ddb455';

export const AVATAR_VIEWBOX = '0 0 200 380';

/** مناطق القص لمعاينة كل فئة. */
export const CROPS: Record<string, string> = {
  jilbab: '20 130 160 230', hijab: '28 20 144 200', shoes: '40 318 120 60', bag: '8 140 190 200', acc: '12 150 176 150',
  extra: '44 150 112 100', coat: '14 140 172 190', goggles: '44 54 112 70', gloves: '0 236 200 70', touch: '48 150 104 130',
};

const o = (cat: keyof typeof CATALOG, i: number): Opt | null => (i >= 0 ? CATALOG[cat].opts[i] ?? null : null);
const s = (v: unknown, d = '#ffffff') => (typeof v === 'string' ? v : d);

export const Avatar: React.FC<{
  look: Look;
  /** المراحل المفتوحة: [الأساسية، اللمسات، خبيرة المختبر]؛ الأولى تُعرض دائمًا. */
  unlocked?: [boolean, boolean, boolean];
  girl?: 0 | 1;
  viewBox?: string;
  className?: string;
  label?: string;
}> = ({ look, unlocked = [true, false, false], girl = 0, viewBox = AVATAR_VIEWBOX, className = '', label }) => {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const skin = SKINS[girl];
  const jil = o('jilbab', look.jilbab) ?? CATALOG.jilbab.opts[0];
  const hij = o('hijab', look.hijab) ?? CATALOG.hijab.opts[0];
  const sh = o('shoes', look.shoes) ?? CATALOG.shoes.opts[0];
  const st2 = unlocked[1], st3 = unlocked[2];
  const bag = st2 ? o('bag', look.bag) : null;
  const acc = st2 ? o('acc', look.acc) : null;
  const extra = st2 ? o('extra', look.extra) : null;
  const coat = st3 ? o('coat', look.coat) ?? CATALOG.coat.opts[0] : null;
  const gog = st3 ? o('goggles', look.goggles) ?? CATALOG.goggles.opts[0] : null;
  const glv = st3 ? o('gloves', look.gloves) ?? CATALOG.gloves.opts[0] : null;
  const touch = st3 ? o('touch', look.touch) : null;
  const jf = s(jil.fill), jt = s(jil.trim), pat = s(jil.pat, 'plain');
  const trimC = coat ? (typeof coat.trim === 'string' ? coat.trim : null) : null;

  const sleeveL = 'M64 150 C44 166 30 200 22 264 Q32 284 52 274 C58 232 70 200 86 178 Z';
  const sleeveR = 'M136 150 C156 166 170 200 178 264 Q168 284 148 274 C142 232 130 200 114 178 Z';
  const coatSleeveL = 'M62 150 C42 166 28 200 19 268 Q32 292 57 279 C63 232 72 200 88 178 Z';
  const coatSleeveR = 'M138 150 C158 166 172 200 181 268 Q168 292 143 279 C137 232 128 200 112 178 Z';

  return (
    <svg viewBox={viewBox} className={className} role="img" aria-label={label ?? 'شخصية الصقورة'}>
      <defs>
        <linearGradient id={`${uid}j`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={jf} /><stop offset="1" stopColor={jf} stopOpacity="0.82" /></linearGradient>
        <linearGradient id={`${uid}c`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#e9eefb" /><stop offset="0.5" stopColor="#ffffff" /><stop offset="1" stopColor="#e1e8f8" /></linearGradient>
      </defs>
      <ellipse cx="100" cy="358" rx="66" ry="9" fill="#000" opacity="0.28" />

      {/* حقيبة الظهر (خلف الجسم) */}
      {bag?.kind === 'backpack' && (
        <g>
          <rect x="48" y="150" width="104" height="116" rx="24" fill={s(bag.fill)} stroke="#0b1838" strokeWidth="2" />
          <rect x="68" y="214" width="64" height="38" rx="9" fill={s(bag.accent)} opacity="0.5" />
          <path d="M82 150 Q100 132 118 150" stroke={s(bag.accent)} strokeWidth="5" fill="none" strokeLinecap="round" />
        </g>
      )}

      {/* الحذاء */}
      <g>
        {[82, 118].map((x, k) => (
          <g key={k}>
            {sh.style === 'boot' && <rect x={x - 12} y="326" width="24" height="26" rx="8" fill={s(sh.fill)} />}
            <ellipse cx={x} cy="352" rx="18" ry="8.5" fill={s(sh.fill)} stroke="#0b1838" strokeWidth="1.5" />
            {sh.style === 'sneaker' && <><ellipse cx={x} cy="357" rx="18" ry="3.4" fill="#ffffff" stroke="#0b1838" strokeWidth="1" /><path d={`M${x - 8} 349 L${x + 8} 349`} stroke={s(sh.accent)} strokeWidth="2.6" /></>}
            {sh.style === 'flat' && <circle cx={x + (k ? -6 : 6)} cy="350" r="2.6" fill={s(sh.accent)} />}
            {sh.style === 'boot' && <rect x={x - 12} y="332" width="24" height="4" fill={s(sh.accent)} />}
          </g>
        ))}
      </g>

      {/* الجلباب الواسع الطويل */}
      <g>
        <path d="M64 148 C48 156 38 176 36 214 L24 338 Q100 358 176 338 L164 214 C162 176 152 156 136 148 Z" fill={`url(#${uid}j)`} />
        <path d={sleeveL} fill={jf} /><path d={sleeveR} fill={jf} />
        <path d="M100 214 L100 346" stroke="#000" strokeOpacity="0.16" strokeWidth="2" />
        {pat === 'band' && <path d="M26 322 Q100 340 174 322 L176 338 Q100 358 24 338 Z" fill={jt} opacity="0.95" />}
        {pat === 'dots' && [[52, 318], [74, 328], [96, 322], [118, 330], [140, 322], [158, 316], [64, 300], [136, 298], [100, 304]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="4" fill={jt} opacity="0.95" />)}
        {pat === 'stripes' && <path d="M68 190 L58 340 M132 190 L142 340" stroke={jt} strokeWidth="5" opacity="0.85" />}
        {pat === 'border' && <path d="M92 214 L90 344 M108 214 L110 344 M28 332 Q100 350 172 332" stroke={jt} strokeWidth="3.5" fill="none" />}
        {pat === 'plain' && <path d="M26 330 Q100 348 174 330" stroke={jt} strokeWidth="3" fill="none" opacity="0.9" />}
        {pat !== 'plain' && <><path d="M22 264 Q32 284 52 274" stroke={jt} strokeWidth="4" fill="none" /><path d="M178 264 Q168 284 148 274" stroke={jt} strokeWidth="4" fill="none" /></>}
        <circle cx="35" cy="283" r="8.5" fill={skin} /><circle cx="165" cy="283" r="8.5" fill={skin} />
      </g>

      {/* معطف المختبر الأبيض الواسع */}
      {coat && (
        <g>
          <path d="M62 148 C44 158 36 182 34 214 L24 306 Q100 330 176 306 L166 214 C164 182 156 158 138 148 L100 168 Z" fill={`url(#${uid}c)`} stroke="#b9c6e6" strokeWidth="1.5" />
          <path d={coatSleeveL} fill={`url(#${uid}c)`} stroke="#b9c6e6" strokeWidth="1.5" /><path d={coatSleeveR} fill={`url(#${uid}c)`} stroke="#b9c6e6" strokeWidth="1.5" />
          <path d="M100 168 L100 316" stroke="#9fb0d8" strokeWidth="2" />
          <path d="M100 168 L80 150 L68 166 L90 216 Z" fill={typeof coat.collar === 'string' ? coat.collar : '#eef2fc'} stroke="#b9c6e6" strokeWidth="1.5" />
          <path d="M100 168 L120 150 L132 166 L110 216 Z" fill={typeof coat.collar === 'string' ? coat.collar : '#eef2fc'} stroke="#b9c6e6" strokeWidth="1.5" />
          {touch?.kind === 'button'
            ? [200, 236, 272].map(y => <circle key={y} cx="106" cy={y} r="4" fill={GOLD} stroke="#a87d2c" />)
            : [200, 236, 272].map(y => <circle key={y} cx="106" cy={y} r="2.6" fill="#9fb0d8" />)}
          <path d="M28 258 L52 262 M172 258 L148 262" stroke="#b9c6e6" strokeWidth="2" />
          <rect x="56" y="206" width="24" height="26" rx="4" fill="#f3f6fe" stroke="#b9c6e6" strokeWidth="1.5" />
          {trimC && <path d={`M34 214 L24 306 Q100 330 176 306 L166 214 M100 168 L100 316 M24 300 Q100 324 176 300 M${19} 268 Q32 292 57 279 M181 268 Q168 292 143 279`} stroke={trimC} strokeWidth="3.6" fill="none" strokeLinecap="round" />}
          {typeof coat.cuff === 'string' && <><path d="M19 268 Q32 292 57 279" stroke={coat.cuff} strokeWidth="7" fill="none" /><path d="M181 268 Q168 292 143 279" stroke={coat.cuff} strokeWidth="7" fill="none" /></>}
          {coat.emb === true && (
            <g transform="translate(70 252)" fill="none" stroke={trimC ?? '#6f9bf5'} strokeWidth="1.8">
              <ellipse rx="11" ry="4.2" /><ellipse rx="11" ry="4.2" transform="rotate(60)" /><ellipse rx="11" ry="4.2" transform="rotate(120)" /><circle r="2" fill={trimC ?? '#6f9bf5'} />
            </g>
          )}
          {touch?.kind === 'pens' && <g><path d="M62 206 V196 M68 206 V194 M74 206 V197" stroke="#2f5fcf" strokeWidth="2.6" strokeLinecap="round" /><path d="M68 206 V194" stroke="#d9495f" strokeWidth="2.6" strokeLinecap="round" /><path d="M74 206 V197" stroke={GOLD} strokeWidth="2.6" strokeLinecap="round" /></g>}
          {touch?.kind === 'badge' && <g><rect x="112" y="204" width="30" height="20" rx="3" fill="#fff" stroke="#2f5fcf" strokeWidth="1.6" /><rect x="116" y="209" width="10" height="10" rx="2" fill={GOLD} /><path d="M129 211 H138 M129 216 H136" stroke="#2f5fcf" strokeWidth="1.6" /></g>}
          {touch?.kind === 'emblem' && <g transform="translate(70 220)" fill="none" stroke="#2f5fcf" strokeWidth="2"><ellipse rx="10" ry="3.8" /><ellipse rx="10" ry="3.8" transform="rotate(60)" /><ellipse rx="10" ry="3.8" transform="rotate(120)" /><circle r="2.2" fill={GOLD} /></g>}
        </g>
      )}

      {/* حقائب أمامية */}
      {bag?.kind === 'shoulder' && <g><path d="M138 152 L54 260" stroke={s(bag.accent)} strokeWidth="5" strokeLinecap="round" /><rect x="22" y="252" width="44" height="42" rx="9" fill={s(bag.fill)} stroke="#0b1838" strokeWidth="2" /><path d="M22 266 H66" stroke={s(bag.accent)} strokeWidth="4" /><circle cx="44" cy="272" r="3" fill={s(bag.accent)} /></g>}
      {bag?.kind === 'cross' && <g><path d="M64 152 L150 248" stroke={s(bag.accent)} strokeWidth="5" strokeLinecap="round" /><rect x="136" y="242" width="34" height="32" rx="8" fill={s(bag.fill)} stroke="#0b1838" strokeWidth="2" /><path d="M136 254 H170" stroke={s(bag.accent)} strokeWidth="3" /></g>}
      {bag?.kind === 'backpack' && <g><path d="M76 152 L80 236 M124 152 L120 236" stroke={s(bag.accent)} strokeWidth="8" strokeLinecap="round" opacity="0.95" /></g>}
      {bag?.kind === 'tote' && <g><path d="M156 296 Q168 262 182 296" stroke={s(bag.accent)} strokeWidth="4" fill="none" /><rect x="146" y="296" width="42" height="40" rx="6" fill={s(bag.fill)} stroke="#0b1838" strokeWidth="2" /><path d="M146 310 H188" stroke={s(bag.accent)} strokeWidth="3" /></g>}

      {/* اليدان والقفازات */}
      {glv && (
        <g>
          {[35, 165].map((x, k) => (
            <g key={k}>
              <circle cx={x} cy="283" r="11" fill={s(glv.fill)} stroke="#0b1838" strokeWidth="1.4" />
              <path d={`M${x - 5} 289 V281 M${x} 291 V280 M${x + 5} 289 V281`} stroke="#0b1838" strokeOpacity="0.35" strokeWidth="1.4" />
              <rect x={x - 11} y="268" width="22" height="7" rx="3" fill={s(glv.fill)} stroke="#0b1838" strokeWidth="1.2" />
            </g>
          ))}
        </g>
      )}
      {bag?.kind === 'clutch' && <g transform="rotate(-18 170 290)"><rect x="150" y="280" width="38" height="24" rx="5" fill={s(bag.fill)} stroke="#0b1838" strokeWidth="2" /><path d="M150 288 H188" stroke={s(bag.accent)} strokeWidth="3" /></g>}

      {/* إكسسوارات المعصم واليد */}
      {acc?.kind === 'watch' && <g><rect x="21" y="266" width="28" height="9" rx="4" fill={s(acc.fill)} stroke="#0b1838" strokeWidth="1.4" /><circle cx="35" cy="270.5" r="6" fill="#fff" stroke="#0b1838" strokeWidth="1.6" /><path d="M35 270 V266 M35 270 L38 272" stroke="#0b1838" strokeWidth="1.2" /></g>}
      {acc?.kind === 'bracelet' && <g fill="none" stroke={s(acc.fill)} strokeWidth="4"><ellipse cx="165" cy="270" rx="14" ry="4.6" /><ellipse cx="165" cy="270" rx="14" ry="4.6" stroke="#fff" strokeWidth="1.2" strokeDasharray="2 5" /></g>}
      {acc?.kind === 'ring' && <circle cx="170" cy="288" r="3.4" fill="none" stroke={s(acc.fill)} strokeWidth="2.2" />}

      {/* الوشاح: يغطي الشعر والرقبة والصدر */}
      <g>
        <path d="M100 28 C60 28 46 64 48 96 C49 118 40 134 36 152 C31 180 46 198 62 208 L100 218 L138 208 C154 198 169 180 164 152 C160 134 151 118 152 96 C154 64 140 28 100 28 Z" fill={s(hij.fill)} stroke={s(hij.edge)} strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M60 122 C58 152 62 180 76 202 M140 122 C142 152 138 180 124 202" stroke={s(hij.edge)} strokeWidth="2" fill="none" opacity="0.55" />
        {s(hij.pat) === 'dots' && [[68, 60], [132, 60], [60, 96], [140, 96], [66, 140], [134, 140], [78, 176], [122, 176], [100, 196], [100, 40]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="3.4" fill={GOLD} opacity="0.9" />)}
        {/* الوجه */}
        <ellipse cx="100" cy="88" rx="25.5" ry="31" fill={skin} stroke={s(hij.edge)} strokeWidth="3" />
        <path d="M79 74 Q88 69 96 74 M104 74 Q112 69 121 74" stroke="#4a3426" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        <ellipse cx="89" cy="86" rx="3.4" ry="4.4" fill="#2a1a14" /><ellipse cx="111" cy="86" rx="3.4" ry="4.4" fill="#2a1a14" />
        <circle cx="90.2" cy="84.6" r="1.2" fill="#fff" /><circle cx="112.2" cy="84.6" r="1.2" fill="#fff" />
        <path d="M100 92 Q98 99 101 100" stroke="#b98a68" strokeWidth="1.6" fill="none" strokeLinecap="round" />
        <path d="M91 108 Q100 115 109 108" stroke="#b5495e" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        <ellipse cx="79" cy="100" rx="5.5" ry="3.4" fill="#e58aa0" opacity="0.33" /><ellipse cx="121" cy="100" rx="5.5" ry="3.4" fill="#e58aa0" opacity="0.33" />
      </g>

      {/* نظارات الحماية */}
      {gog && (
        <g>
          <path d="M70 86 L50 84 M130 86 L150 84" stroke={s(gog.frame)} strokeWidth="5" strokeLinecap="round" />
          <rect x="69" y="75" width="27" height="21" rx="9" fill={s(gog.lens)} fillOpacity="0.55" stroke={s(gog.frame)} strokeWidth="3.4" />
          <rect x="104" y="75" width="27" height="21" rx="9" fill={s(gog.lens)} fillOpacity="0.55" stroke={s(gog.frame)} strokeWidth="3.4" />
          <path d="M96 84 Q100 80 104 84" stroke={s(gog.frame)} strokeWidth="3" fill="none" />
          <path d="M74 80 L82 78 M109 80 L117 78" stroke="#fff" strokeWidth="2" opacity="0.7" strokeLinecap="round" />
        </g>
      )}

      {/* عقد ودبابيس وإضافات على الوشاح والصدر */}
      {acc?.kind === 'necklace' && Array.from({ length: 9 }, (_, i) => { const t = i / 8; const x = 70 + t * 60; const y = 178 + Math.sin(t * Math.PI) * 24; return <circle key={i} cx={x} cy={y} r="3.8" fill={s(acc.fill)} stroke="#c9b27a" strokeWidth="0.8" />; })}
      {acc?.kind === 'brooch' && <g transform="translate(76 192)">{[0, 72, 144, 216, 288].map(a => <ellipse key={a} cx="0" cy="-6" rx="3.6" ry="6" fill={s(acc.fill)} transform={`rotate(${a})`} />)}<circle r="3.2" fill="#fff" stroke="#a87d2c" /></g>}
      {acc?.kind === 'pin' && <g><circle cx="126" cy="126" r="4.6" fill={s(acc.fill)} stroke="#fff" strokeWidth="1.4" /><path d="M126 130 L128 140" stroke="#cfd9f5" strokeWidth="2" strokeLinecap="round" /></g>}
      {extra?.kind === 'falcon' && <g transform="translate(124 196)"><path d="M-9 4 Q-3 -8 6 -6 Q10 -9 12 -5 L7 -1 Q4 7 -9 4 Z" fill={s(extra.fill)} stroke="#a87d2c" strokeWidth="1.2" /><circle cx="6.5" cy="-4.4" r="1" fill="#0b1838" /></g>}
      {extra?.kind === 'atom' && <g transform="translate(126 198)" fill="none" stroke={s(extra.fill)} strokeWidth="1.8"><circle r="11" fill="#13265a" stroke={GOLD} /><ellipse rx="9" ry="3.4" /><ellipse rx="9" ry="3.4" transform="rotate(60)" /><ellipse rx="9" ry="3.4" transform="rotate(120)" /><circle r="1.8" fill={GOLD} stroke="none" /></g>}
      {extra?.kind === 'star' && <path transform="translate(126 196)" d="M0 -9 L2.6 -2.8 L9 -2.6 L4 1.6 L5.8 8 L0 4.4 L-5.8 8 L-4 1.6 L-9 -2.6 L-2.6 -2.8 Z" fill={s(extra.fill)} stroke="#a87d2c" strokeWidth="1" />}
      {extra?.kind === 'flask' && <g transform="translate(142 262)"><path d="M-3 -9 H3 V-3 L9 8 H-9 L-3 -3 Z" fill={s(extra.fill)} fillOpacity="0.6" stroke="#cfd9f5" strokeWidth="1.6" /><path d="M-6 3 H6 L9 8 H-9 Z" fill="#6f9bf5" /></g>}
    </svg>
  );
};
