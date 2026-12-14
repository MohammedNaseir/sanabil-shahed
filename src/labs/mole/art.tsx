/** رسوم مختبر المول: الصقر الكيميائي بمعطف المختبر والنظارات، وخلفية المختبر، وأيقونات الألعاب الست. */
import React from 'react';
import type { MoleGameId } from './data';

const GOLD = '#ddb455';

export const ChemFalcon: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 200 220" className={className} role="img" aria-label="صقر الكيمياء بمعطف المختبر والنظارات الواقية">
    <defs>
      <linearGradient id="cf-body" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3b66c4" /><stop offset="1" stopColor="#13265a" /></linearGradient>
      <linearGradient id="cf-coat" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#dfe6f8" /><stop offset="0.5" stopColor="#fff" /><stop offset="1" stopColor="#d5def4" /></linearGradient>
    </defs>
    <ellipse cx="100" cy="210" rx="62" ry="8" fill="#000" opacity="0.3" />
    <path d="M82 188 L76 206 M76 206 l-12 4 M76 206 l2 8 M76 206 l12 4 M118 188 L124 206 M124 206 l-12 4 M124 206 l-2 8 M124 206 l12 4" stroke={GOLD} strokeWidth="5" strokeLinecap="round" fill="none" />
    <path d="M100 30 C58 30 52 70 56 92 C40 118 46 176 100 194 C154 176 160 118 144 92 C148 70 142 30 100 30 Z" fill="url(#cf-body)" />
    {/* المعطف */}
    <path d="M64 108 C46 122 42 168 56 188 L100 196 L144 188 C158 168 154 122 136 108 L100 126 Z" fill="url(#cf-coat)" stroke="#9fb0d8" strokeWidth="2" />
    <path d="M64 108 L100 126 L84 146 L68 128 Z M136 108 L100 126 L116 146 L132 128 Z" fill="#eef2fc" stroke="#9fb0d8" strokeWidth="2" />
    <path d="M100 126 V196" stroke="#9fb0d8" strokeWidth="2" />
    {[150, 166, 182].map(y => <circle key={y} cx="106" cy={y} r="3" fill={GOLD} />)}
    <rect x="62" y="158" width="24" height="20" rx="3" fill="#f3f6fe" stroke="#9fb0d8" />
    <path d="M68 158 V148 M76 158 V150" stroke="#2f6fd6" strokeWidth="3" strokeLinecap="round" />
    {/* الجناح الممسك بالدورق */}
    <path d="M142 114 C168 118 176 138 172 154 L152 150 C154 138 148 130 136 128 Z" fill="#2a4a96" />
    <g transform="translate(170 156)"><path d="M-6 -20 H6 V-6 L17 16 Q18 22 12 22 H-12 Q-18 22 -17 16 L-6 -6 Z" fill="#cfe6ff" fillOpacity="0.35" stroke="#eaf3ff" strokeWidth="2.4" /><path d="M-11 6 H11 L17 18 Q17 22 12 22 H-12 Q-17 22 -17 18 Z" fill="#4a9bff" /><circle cx="-2" cy="10" r="2.5" fill="#dff" /></g>
    <path d="M58 114 C36 126 30 152 36 168 C44 156 52 148 66 142 Z" fill="#2a4a96" />
    {/* الرأس */}
    <path d="M100 32 C66 32 58 58 62 80 C70 102 130 102 138 80 C142 58 134 32 100 32 Z" fill="#1d356f" />
    <path d="M70 74 Q100 108 130 74 Q126 100 100 102 Q74 100 70 74 Z" fill="#f4ead2" />
    <path d="M90 80 Q100 74 110 80 Q108 92 98 99 Q100 90 92 88 Z" fill={GOLD} stroke="#8d6722" strokeWidth="1.5" />
    <circle cx="83" cy="64" r="8" fill="#ffcf4d" /><circle cx="117" cy="64" r="8" fill="#ffcf4d" /><circle cx="84" cy="64" r="4" fill="#0b1020" /><circle cx="116" cy="64" r="4" fill="#0b1020" />
    {/* النظارات الواقية */}
    <path d="M62 62 H68 M132 62 H138" stroke={GOLD} strokeWidth="5" strokeLinecap="round" />
    <rect x="68" y="52" width="30" height="24" rx="10" fill="#bfe0ff" fillOpacity="0.4" stroke={GOLD} strokeWidth="3.6" />
    <rect x="102" y="52" width="30" height="24" rx="10" fill="#bfe0ff" fillOpacity="0.4" stroke={GOLD} strokeWidth="3.6" />
    <path d="M98 62 H102" stroke={GOLD} strokeWidth="3.6" />
    <path d="M74 58 L82 56 M108 58 L116 56" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
  </svg>
);

export const LabWall: React.FC = () => (
  <svg viewBox="0 0 800 300" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 w-full h-full" aria-hidden="true">
    <rect width="800" height="300" fill="#0b1a45" />
    {[90, 240].map((y, row) => (
      <g key={y} opacity="0.32">
        <rect x="0" y={y} width="800" height="5" fill={GOLD} />
        {Array.from({ length: 14 }, (_, i) => {
          const x = 30 + i * 58 + row * 20;
          return i % 2
            ? <g key={i}><path d={`M${x - 6} ${y - 46} H${x + 6} V${y - 28} L${x + 20} ${y} H${x - 20} L${x - 6} ${y - 28} Z`} fill="none" stroke="#cfd9f5" strokeWidth="2" /><path d={`M${x - 13} ${y - 13} H${x + 13} L${x + 20} ${y} H${x - 20} Z`} fill="#4a7be6" /></g>
            : <g key={i}><rect x={x - 9} y={y - 52} width="18" height="52" rx="8" fill="none" stroke="#cfd9f5" strokeWidth="2" /><rect x={x - 9} y={y - 24} width="18" height="24" rx="8" fill={GOLD} /></g>;
        })}
      </g>
    ))}
    {[[70, 150], [730, 160]].map(([x, y]) => (
      <g key={x} fill="none" stroke="#6f9bf5" strokeWidth="2" opacity="0.4"><ellipse cx={x} cy={y} rx="56" ry="20" /><ellipse cx={x} cy={y} rx="56" ry="20" transform={`rotate(60 ${x} ${y})`} /><ellipse cx={x} cy={y} rx="56" ry="20" transform={`rotate(120 ${x} ${y})`} /><circle cx={x} cy={y} r="8" fill={GOLD} /></g>
    ))}
    <rect width="800" height="300" fill="#081233" opacity="0.42" />
  </svg>
);

export const GameArt: React.FC<{ id: MoleGameId }> = ({ id }) => (
  <svg viewBox="0 0 160 100" className="w-full h-full" aria-hidden="true" fill="none">
    {id === 'wheel' && (
      <g>
        <circle cx="80" cy="54" r="40" fill="#1f3f99" stroke={GOLD} strokeWidth="5" />
        {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M80 54 L${80 + 38 * Math.cos((i * Math.PI) / 4)} ${54 + 38 * Math.sin((i * Math.PI) / 4)}`} stroke={GOLD} strokeWidth="1.6" />)}
        <circle cx="80" cy="54" r="9" fill="#0b1838" stroke={GOLD} strokeWidth="3" /><path d="M70 6 H90 L80 22 Z" fill="#d9495f" />
      </g>
    )}
    {id === 'box' && (
      <g>
        <rect x="46" y="46" width="68" height="44" rx="6" fill="#1f3f99" stroke={GOLD} strokeWidth="4" />
        <path d="M46 46 L56 20 H104 L114 46" fill="#2a4fb0" stroke={GOLD} strokeWidth="4" strokeLinejoin="round" transform="rotate(-16 46 46)" />
        <text x="80" y="78" textAnchor="middle" fontSize="28" fontWeight="800" fill="#f6e2a8" fontFamily="Cairo, sans-serif">؟</text>
      </g>
    )}
    {id === 'balloon' && [[50, 44, '#3b6fd6'], [82, 34, '#e0ac42'], [112, 48, '#d23c57']].map(([x, y, c]) => (
      <g key={c}><ellipse cx={x} cy={y} rx="17" ry="22" fill={c as string} /><ellipse cx={(x as number) - 6} cy={(y as number) - 8} rx="4" ry="7" fill="#fff" opacity="0.55" /><path d={`M${x} ${(y as number) + 22} q-6 14 2 30`} stroke="#cfd9f5" strokeWidth="1.5" /></g>
    ))}
    {id === 'match' && (
      <g>
        <path d="M28 78 V22 H132 V78" stroke="#fff" strokeWidth="5" />
        <path d="M38 24 V72 M52 24 V72 M66 24 V72 M80 24 V72 M94 24 V72 M108 24 V72 M122 24 V72 M30 36 H130 M30 50 H130 M30 64 H130" stroke="#cfd9f5" strokeOpacity="0.45" />
        <path d="M10 80 H150" stroke="#fff" strokeWidth="3" /><circle cx="80" cy="84" r="10" fill="#fff" stroke="#0b1838" strokeWidth="2" />
      </g>
    )}
    {id === 'looks' && (
      <g>
        {[54, 106].map((x, k) => (
          <g key={x}>
            <path d={`M${x} 10 C${x - 18} 10 ${x - 22} 34 ${x - 18} 46 L${x - 26} 92 H${x + 26} L${x + 18} 46 C${x + 22} 34 ${x + 18} 10 ${x} 10 Z`} fill={k ? '#2a4fb0' : '#f4f7ff'} stroke={GOLD} strokeWidth="2" />
            <ellipse cx={x} cy="30" rx="9" ry="12" fill="#f1d3b3" />
          </g>
        ))}
      </g>
    )}
    {id === 'rope' && (
      <g>
        <path d="M10 56 Q80 66 150 56" stroke="#c1914d" strokeWidth="9" strokeLinecap="round" /><path d="M10 56 Q80 66 150 56" stroke="#f0d49a" strokeWidth="7" strokeDasharray="3 8" />
        <rect x="74" y="50" width="12" height="24" rx="3" fill="#d9495f" stroke="#fff" strokeWidth="2" />
        <circle cx="28" cy="34" r="11" fill="#9dbcff" /><path d="M20 46 L10 92 H46 L36 46 Z" fill="#2a4fb0" />
        <circle cx="132" cy="34" r="11" fill="#d9a77c" /><path d="M124 46 L120 92 M138 46 L148 92" stroke="#f4f7ff" strokeWidth="9" strokeLinecap="round" />
        <path d="M80 8 V96" stroke="#fff" strokeOpacity="0.3" strokeDasharray="4 5" />
      </g>
    )}
  </svg>
);
