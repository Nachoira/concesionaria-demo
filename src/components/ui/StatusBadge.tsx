import React from 'react';

const ESTILOS: Record<string, string> = {
  // vehículos
  disponible: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  reservado: 'bg-amber-50 text-amber-700 border-amber-200',
  vendido: 'bg-slate-100 text-slate-600 border-slate-200',
  // ventas
  Completada: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'Pendiente entrega': 'bg-amber-50 text-amber-700 border-amber-200',
  // agenda
  Pendiente: 'bg-amber-50 text-amber-700 border-amber-200',
  Realizada: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Cancelada: 'bg-red-50 text-red-700 border-red-200',
  // condición
  Nuevo: 'bg-red-50 text-red-700 border-red-200',
  Usado: 'bg-slate-100 text-slate-700 border-slate-200',
  // roles
  admin: 'bg-red-50 text-red-700 border-red-200',
  gerente: 'bg-amber-50 text-amber-700 border-amber-200',
  vendedor: 'bg-sky-50 text-sky-700 border-sky-200',
};

interface StatusBadgeProps {
  valor: string;
  etiqueta?: string;
}

export function StatusBadge({ valor, etiqueta }: StatusBadgeProps) {
  const estilo = ESTILOS[valor] || 'bg-slate-100 text-slate-700 border-slate-200';
  return (
    <span className={`badge ${etiqueta ? '' : 'capitalize'} ${estilo}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
      {etiqueta ?? valor}
    </span>
  );
}
