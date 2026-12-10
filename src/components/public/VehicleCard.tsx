import React from 'react';
import Link from 'next/link';
import { Gauge, Fuel, Settings2, MapPin, ArrowUpRight } from 'lucide-react';
import { Vehiculo, Sucursal } from '@/types';
import { CarPlaceholder } from '@/components/shared/CarPlaceholder';
import { formatPrecio, formatKm } from '@/utils/formatters';

interface VehicleCardProps {
  vehiculo: Vehiculo;
  sucursal?: Sucursal;
}

export function VehicleCard({ vehiculo, sucursal }: VehicleCardProps) {
  return (
    <article className="group flex flex-col rounded-xl border border-slate-200 bg-white overflow-hidden transition-colors hover:border-slate-400">
      <Link href={`/vehiculos/${vehiculo.id}`} className="block relative">
        <CarPlaceholder
          tipo={vehiculo.tipo}
          colorHex={vehiculo.colorHex}
          marca={vehiculo.marca}
          modelo={vehiculo.modelo}
          vista="lateral"
          className="h-44 w-full"
        />
        <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
          <span
            className={`rounded-md px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide ${
              vehiculo.condicion === 'Nuevo'
                ? 'bg-red-600 text-white'
                : 'bg-slate-900 text-white'
            }`}
          >
            {vehiculo.condicion}
          </span>
          {vehiculo.estado === 'reservado' && (
            <span className="rounded-md bg-amber-500 px-2 py-0.5 text-[11px] font-bold uppercase text-slate-950">
              Reservado
            </span>
          )}
        </div>
        <span className="absolute top-2.5 right-2.5 rounded-md bg-white/90 border border-slate-200 px-2 py-0.5 text-[11px] font-semibold text-slate-800">
          {vehiculo.anio}
        </span>
      </Link>

      <div className="flex flex-1 flex-col justify-between p-4 gap-4">
        <div className="space-y-1">
          <div className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            <span>{vehiculo.tipo}</span>
            <span>{vehiculo.color}</span>
          </div>
          <Link href={`/vehiculos/${vehiculo.id}`} className="block">
            <h3 className="font-display text-lg font-bold text-slate-900 group-hover:text-red-600 transition-colors leading-snug">
              {vehiculo.marca} {vehiculo.modelo}
            </h3>
            <p className="text-xs text-slate-500 line-clamp-1">{vehiculo.version}</p>
          </Link>
        </div>

        <div className="grid grid-cols-3 gap-1.5 rounded-lg bg-slate-50 border border-slate-200/80 p-2 text-[11px] text-slate-600">
          <div className="flex items-center gap-1 truncate" title={formatKm(vehiculo.kilometraje)}>
            <Gauge className="h-3.5 w-3.5 text-slate-400 shrink-0" />
            <span className="truncate">{vehiculo.kilometraje === 0 ? '0 km' : `${Math.round(vehiculo.kilometraje / 1000)}k km`}</span>
          </div>
          <div className="flex items-center gap-1 truncate" title={vehiculo.combustible}>
            <Fuel className="h-3.5 w-3.5 text-slate-400 shrink-0" />
            <span className="truncate">{vehiculo.combustible}</span>
          </div>
          <div className="flex items-center gap-1 truncate" title={vehiculo.transmision}>
            <Settings2 className="h-3.5 w-3.5 text-slate-400 shrink-0" />
            <span className="truncate">{vehiculo.transmision === 'Automática' ? 'Auto' : 'Manual'}</span>
          </div>
        </div>

        <div className="pt-2 border-t border-slate-100 flex items-end justify-between gap-2">
          <div>
            <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Precio contado
            </span>
            <span className="font-display text-xl font-extrabold text-slate-950">
              {formatPrecio(vehiculo.precio, vehiculo.moneda)}
            </span>
            {sucursal && (
              <span className="flex items-center gap-1 text-[11px] text-slate-500 mt-0.5">
                <MapPin className="h-3 w-3 text-red-600 shrink-0" />
                {sucursal.nombre.replace('Sucursal ', '')}
              </span>
            )}
          </div>

          <Link
            href={`/vehiculos/${vehiculo.id}`}
            className="inline-flex items-center gap-1 rounded-lg bg-slate-900 hover:bg-red-600 px-3 py-2 text-xs font-semibold text-white transition-colors shrink-0"
          >
            Ver ficha
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
