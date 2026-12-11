import React from 'react';
import { TipoVehiculo } from '@/types';

interface CarPlaceholderProps {
  tipo: TipoVehiculo;
  colorHex: string;
  marca: string;
  modelo: string;
  vista?: 'lateral' | 'frontal' | 'trasera';
  className?: string;
  /** Sin fondo propio: sirve para apoyar el auto sobre secciones oscuras (hero). */
  sinFondo?: boolean;
}

/**
 * Ilustración SVG vectorial del vehículo, sin imágenes externas.
 * Para usar fotos reales en producción: renderizá la foto del vehículo en un `<img />`
 * y dejá este componente como respaldo cuando no haya foto cargada.
 */
export function CarPlaceholder({
  tipo,
  colorHex,
  marca,
  modelo,
  vista = 'lateral',
  className = 'h-48 w-full',
  sinFondo = false,
}: CarPlaceholderProps) {
  const fillBody = colorHex || '#334155';
  const isLight = ['#F8FAFC', '#F1F5F9', '#E2E8F0', '#CBD5E1'].includes(fillBody.toUpperCase());
  const strokeColor = isLight ? '#475569' : '#0F172A';
  const cabinFill = isLight ? '#1E293B' : '#0F172A';

  const lateral = () => {
    let cuerpo = '';
    let vidrios: string[] = [];
    let puertas: number[] = [150, 198];

    switch (tipo) {
      case 'Pick-up':
        cuerpo =
          'M26 128 L26 104 C26 100 30 98 34 98 L120 98 L126 94 C132 80 142 70 156 68 L196 68 C208 69 216 80 224 94 L268 100 C284 102 296 108 296 124 L296 134 L26 134 Z';
        vidrios = ['M134 93 C140 82 148 74 158 73 L192 73 C200 74 206 82 212 93 Z'];
        puertas = [172];
        break;
      case 'SUV':
        cuerpo =
          'M30 130 L30 108 C30 102 36 98 46 96 L84 92 L112 66 C116 62 120 60 126 60 L226 60 C234 60 240 64 246 72 L262 94 L284 100 C294 103 298 110 298 124 L298 134 L30 134 Z';
        vidrios = ['M118 90 L132 68 L170 68 L170 90 Z', 'M176 68 L224 68 C230 68 234 72 238 78 L248 90 L176 90 Z'];
        puertas = [173, 120];
        break;
      case 'Utilitario':
        cuerpo =
          'M32 134 L32 100 C32 94 36 90 44 89 L80 84 L100 56 C102 52 106 50 110 50 L248 50 C256 50 260 54 262 60 L270 92 L286 98 C294 100 298 106 298 122 L298 134 Z';
        vidrios = ['M106 80 L118 57 L158 57 L158 80 Z'];
        puertas = [166, 214];
        break;
      case 'Sedán':
        cuerpo =
          'M30 128 C30 116 36 110 52 106 L92 99 C104 90 122 72 142 69 L196 69 C214 70 234 88 248 98 L280 104 C292 107 296 114 296 128 L296 134 L30 134 Z';
        vidrios = ['M108 98 C118 85 132 76 146 74 L192 74 C204 75 222 88 234 98 Z'];
        puertas = [168, 206];
        break;
      default:
        cuerpo =
          'M32 130 L34 106 C36 100 42 98 52 96 L86 92 L112 68 C116 64 122 62 128 62 L214 62 C224 62 232 68 238 78 L252 96 L282 102 C292 104 296 110 296 124 L296 134 L32 134 Z';
        vidrios = ['M118 90 L134 70 L206 70 C214 70 220 76 226 82 L238 90 Z'];
        puertas = [164, 204];
    }

    return (
      <g>
        <path d={cuerpo} fill={fillBody} stroke={strokeColor} strokeOpacity="0.45" strokeWidth="1.6" strokeLinejoin="round" />
        <path d={cuerpo} fill="url(#autoShade)" />
        {vidrios.map((d, i) => (
          <g key={i}>
            <path d={d} fill="url(#autoGlass)" stroke={strokeColor} strokeOpacity="0.5" strokeWidth="1.2" strokeLinejoin="round" />
          </g>
        ))}
        {puertas.map((x) => (
          <g key={x}>
            <path d={`M${x} 92 L${x} 128`} stroke="#000" strokeOpacity="0.2" strokeWidth="1.2" />
            <rect x={x + 6} y="99" width="9" height="2.6" rx="1.3" fill="#000" fillOpacity="0.28" />
          </g>
        ))}
        {/* línea de carácter */}
        <path d="M38 114 L286 114" stroke="#fff" strokeOpacity="0.22" strokeWidth="1.5" />
        {/* paragolpes y luces */}
        <rect x="28" y="126" width="270" height="7" rx="3.5" fill="#000" fillOpacity="0.2" />
        <path d="M284 105 L297 108 L297 114 L284 113 Z" fill="#FEF9C3" stroke={strokeColor} strokeOpacity="0.5" strokeWidth="1" />
        <rect x="30" y="107" width="6" height="8" rx="2" fill="#EF4444" />
        {/* pasarruedas */}
        <circle cx="90" cy="132" r="25" fill="#0B1220" />
        <circle cx="236" cy="132" r="25" fill="#0B1220" />
        {/* ruedas */}
        {[90, 236].map((cx) => (
          <g key={cx}>
            <circle cx={cx} cy="134" r="20" fill="#111827" />
            <circle cx={cx} cy="134" r="12.5" fill="url(#autoRim)" />
            <circle cx={cx} cy="134" r="4.5" fill="#475569" />
            {[0, 72, 144, 216, 288].map((a) => (
              <line
                key={a}
                x1={cx}
                y1={134}
                x2={cx + 11 * Math.cos((a * Math.PI) / 180)}
                y2={134 + 11 * Math.sin((a * Math.PI) / 180)}
                stroke="#64748B"
                strokeWidth="1.6"
              />
            ))}
          </g>
        ))}
      </g>
    );
  };

  const frontal = () => (
    <g>
      <rect x="65" y="92" width="190" height="58" rx="18" fill={fillBody} stroke={strokeColor} strokeOpacity="0.45" strokeWidth="1.6" />
      <rect x="65" y="92" width="190" height="58" rx="18" fill="url(#autoShade)" />
      <path d="M82 92 L98 54 Q102 48 110 48 L210 48 Q218 48 222 54 L238 92 Z" fill="url(#autoGlass)" />
      <rect x="108" y="106" width="104" height="24" rx="6" fill="#0F172A" />
      <rect x="74" y="104" width="26" height="12" rx="4" fill="#FEF08A" stroke={strokeColor} strokeOpacity="0.5" strokeWidth="1.2" />
      <rect x="220" y="104" width="26" height="12" rx="4" fill="#FEF08A" stroke={strokeColor} strokeOpacity="0.5" strokeWidth="1.2" />
      <rect x="68" y="140" width="32" height="22" rx="6" fill="#0F172A" />
      <rect x="220" y="140" width="32" height="22" rx="6" fill="#0F172A" />
    </g>
  );

  const trasera = () => (
    <g>
      <rect x="68" y="90" width="184" height="58" rx="16" fill={fillBody} stroke={strokeColor} strokeOpacity="0.45" strokeWidth="1.6" />
      <rect x="68" y="90" width="184" height="58" rx="16" fill="url(#autoShade)" />
      <path d="M84 90 L98 52 L222 52 L236 90 Z" fill="url(#autoGlass)" />
      <rect x="76" y="102" width="28" height="12" rx="4" fill="#EF4444" />
      <rect x="216" y="102" width="28" height="12" rx="4" fill="#EF4444" />
      <rect x="126" y="120" width="68" height="18" rx="4" fill="#1E293B" />
      <rect x="72" y="140" width="30" height="20" rx="5" fill="#0F172A" />
      <rect x="218" y="140" width="30" height="20" rx="5" fill="#0F172A" />
    </g>
  );

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden select-none ${
        sinFondo ? '' : 'bg-gradient-to-br from-slate-100 via-slate-50 to-slate-200/80'
      } ${className}`}
    >
      <svg
        viewBox="0 0 320 185"
        className={`w-full h-full object-contain ${sinFondo ? '' : 'max-h-60'}`}
        role="img"
        aria-label={`${marca} ${modelo} - vista ${vista}`}
      >
        <defs>
          <linearGradient id="autoShade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0.38" />
            <stop offset="0.45" stopColor="#fff" stopOpacity="0" />
            <stop offset="1" stopColor="#000" stopOpacity="0.28" />
          </linearGradient>
          <linearGradient id="autoGlass" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#94A3B8" />
            <stop offset="0.5" stopColor={cabinFill} />
            <stop offset="1" stopColor="#334155" />
          </linearGradient>
          <radialGradient id="autoRim" cx="0.4" cy="0.35" r="0.8">
            <stop offset="0" stopColor="#F8FAFC" />
            <stop offset="1" stopColor="#94A3B8" />
          </radialGradient>
        </defs>

        <ellipse cx="163" cy="152" rx="134" ry="7" fill="#000" opacity={sinFondo ? 0.45 : 0.22} />
        {vista === 'frontal' ? frontal() : vista === 'trasera' ? trasera() : lateral()}
      </svg>

      {vista !== 'lateral' && (
        <span className="absolute bottom-2 right-2.5 rounded bg-slate-900/75 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white">
          {vista}
        </span>
      )}
    </div>
  );
}
