import React from 'react';

type Tono = 'rojo' | 'verde' | 'azul' | 'ambar' | 'gris';

const TONOS: Record<Tono, { chip: string; barra: string }> = {
  rojo: { chip: 'bg-red-50 text-red-600', barra: 'from-red-500 to-red-300' },
  verde: { chip: 'bg-emerald-50 text-emerald-600', barra: 'from-emerald-500 to-emerald-300' },
  azul: { chip: 'bg-sky-50 text-sky-600', barra: 'from-sky-500 to-sky-300' },
  ambar: { chip: 'bg-amber-50 text-amber-600', barra: 'from-amber-500 to-amber-300' },
  gris: { chip: 'bg-slate-100 text-slate-700', barra: 'from-slate-700 to-slate-400' },
};

interface KpiCardProps {
  etiqueta: string;
  valor: string;
  detalle?: string;
  icono: React.ComponentType<{ className?: string }>;
  tono?: Tono;
}

export function KpiCard({ etiqueta, valor, detalle, icono: Icono, tono = 'rojo' }: KpiCardProps) {
  const t = TONOS[tono];
  return (
    <div className="card relative overflow-hidden p-5">
      <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${t.barra}`} />
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-slate-500">{etiqueta}</p>
          <p className="font-display text-[1.9rem] leading-tight font-bold tracking-tight text-slate-900 mt-1.5">
            {valor}
          </p>
          {detalle && <p className="text-xs text-slate-500 mt-1">{detalle}</p>}
        </div>
        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${t.chip}`}>
          <Icono className="h-5 w-5" />
        </span>
      </div>
    </div>
  );
}
