import React from 'react';
import { TipoVehiculo } from '@/types';

interface CarPlaceholderProps {
  tipo: TipoVehiculo;
  colorHex: string;
  marca: string;
  modelo: string;
  vista?: 'lateral' | 'frontal' | 'trasera';
  className?: string;
}

/**
 * Placeholder SVG vectorial sin dependencias de imágenes externas.
 * Para usar fotos reales en producción: renderizá `vehiculo.fotos?.[0]` dentro de un `<img />`
 * y usá este componente como fallback cuando no haya foto cargada.
 */
export function CarPlaceholder({
  tipo,
  colorHex,
  marca,
  modelo,
  vista = 'lateral',
  className = 'h-48 w-full',
}: CarPlaceholderProps) {
  const fillBody = colorHex || '#334155';
  const isLight = ['#F8FAFC', '#F1F5F9', '#E2E8F0', '#CBD5E1'].includes(fillBody.toUpperCase());
  const strokeColor = isLight ? '#475569' : '#0F172A';
  const cabinFill = isLight ? '#1E293B' : '#0F172A';

  const renderSilhouette = () => {
    if (vista === 'frontal') {
      return (
        <g>
          <rect x="65" y="92" width="190" height="58" rx="18" fill={fillBody} stroke={strokeColor} strokeWidth="2.5" />
          <path d="M82 92 L98 54 Q102 48 110 48 L210 48 Q218 48 222 54 L238 92 Z" fill={cabinFill} opacity="0.88" />
          {/* Parrilla */}
          <rect x="108" y="106" width="104" height="24" rx="6" fill="#0F172A" />
          {/* Ópticas */}
          <rect x="74" y="104" width="26" height="12" rx="4" fill="#FEF08A" stroke={strokeColor} strokeWidth="1.5" />
          <rect x="220" y="104" width="26" height="12" rx="4" fill="#FEF08A" stroke={strokeColor} strokeWidth="1.5" />
          {/* Ruedas */}
          <rect x="68" y="140" width="32" height="22" rx="6" fill="#0F172A" />
          <rect x="220" y="140" width="32" height="22" rx="6" fill="#0F172A" />
        </g>
      );
    }

    if (vista === 'trasera') {
      return (
        <g>
          <rect x="68" y="90" width="184" height="58" rx="16" fill={fillBody} stroke={strokeColor} strokeWidth="2.5" />
          <path d="M84 90 L98 52 L222 52 L236 90 Z" fill={cabinFill} opacity="0.88" />
          {/* Luces traseras */}
          <rect x="76" y="102" width="28" height="12" rx="4" fill="#EF4444" stroke={strokeColor} strokeWidth="1.5" />
          <rect x="216" y="102" width="28" height="12" rx="4" fill="#EF4444" stroke={strokeColor} strokeWidth="1.5" />
          <rect x="126" y="120" width="68" height="18" rx="4" fill="#1E293B" />
          <rect x="72" y="140" width="30" height="20" rx="5" fill="#0F172A" />
          <rect x="218" y="140" width="30" height="20" rx="5" fill="#0F172A" />
        </g>
      );
    }

    // Vista lateral según tipo de carrocería
    if (tipo === 'Pick-up') {
      return (
        <g>
          {/* Caja + Cabina */}
          <path
            d="M36 102 L126 102 L148 64 L205 64 L228 96 L284 102 L284 138 L36 138 Z"
            fill={fillBody}
            stroke={strokeColor}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path d="M134 98 L152 70 L198 70 L216 98 Z" fill={cabinFill} opacity="0.85" />
        </g>
      );
    }

    if (tipo === 'SUV' || tipo === 'Utilitario') {
      const topY = tipo === 'Utilitario' ? 54 : 60;
      return (
        <g>
          <path
            d={`M42 138 L42 104 L74 96 L104 ${topY} L228 ${topY} L256 98 L280 106 L280 138 Z`}
            fill={fillBody}
            stroke={strokeColor}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path d={`M108 ${topY + 6} L222 ${topY + 6} L246 96 L92 96 Z`} fill={cabinFill} opacity="0.85" />
        </g>
      );
    }

    if (tipo === 'Sedán') {
      return (
        <g>
          <path
            d="M38 138 L44 106 L86 98 L124 68 L204 68 L242 98 L282 106 L284 138 Z"
            fill={fillBody}
            stroke={strokeColor}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path d="M128 74 L198 74 L228 96 L102 96 Z" fill={cabinFill} opacity="0.85" />
        </g>
      );
    }

    // Hatchback
    return (
      <g>
        <path
          d="M44 138 L48 104 L98 68 L202 68 L236 98 L276 106 L276 138 Z"
          fill={fillBody}
          stroke={strokeColor}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path d="M104 74 L196 74 L222 96 L82 96 Z" fill={cabinFill} opacity="0.85" />
      </g>
    );
  };

  return (
    <div
      className={`relative flex items-center justify-center bg-gradient-to-br from-slate-100 via-slate-50 to-slate-200/80 overflow-hidden select-none ${className}`}
    >
      <svg
        viewBox="0 0 320 185"
        className="w-full h-full max-h-52 object-contain"
        role="img"
        aria-label={`${marca} ${modelo} - vista ${vista}`}
      >
        {/* Piso sutil */}
        <ellipse cx="160" cy="146" rx="124" ry="10" fill="#0F172A" opacity="0.12" />
        <line x1="24" y1="146" x2="296" y2="146" stroke="#CBD5E1" strokeWidth="2" />

        {renderSilhouette()}

        {/* Ruedas en vista lateral */}
        {vista === 'lateral' && (
          <>
            <g>
              <circle cx="92" cy="138" r="21" fill="#0F172A" />
              <circle cx="92" cy="138" r="12" fill="#E2E8F0" />
              <circle cx="92" cy="138" r="5" fill="#475569" />
            </g>
            <g>
              <circle cx="232" cy="138" r="21" fill="#0F172A" />
              <circle cx="232" cy="138" r="12" fill="#E2E8F0" />
              <circle cx="232" cy="138" r="5" fill="#475569" />
            </g>
          </>
        )}
      </svg>

      <span className="absolute bottom-2 right-2.5 rounded bg-slate-900/75 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white">
        {vista}
      </span>
    </div>
  );
}
