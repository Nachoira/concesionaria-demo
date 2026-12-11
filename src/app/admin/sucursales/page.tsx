'use client';

import React, { useState } from 'react';
import { MapPin, Phone, Clock, Car, Users, BadgeDollarSign, Crown } from 'lucide-react';
import { useDemoStore } from '@/context/DemoStoreContext';
import { formatPrecio, normalizarEnEquivalenteArs } from '@/utils/formatters';
import { PageHeader } from '@/components/ui/PageHeader';
import { KpiCard } from '@/components/ui/KpiCard';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { SellerPhoto } from '@/components/shared/SellerPhoto';
import { CarPlaceholder } from '@/components/shared/CarPlaceholder';

export default function AdminSucursalesPage() {
  const { usuarioActual, sucursales, empleados, vehiculos, ventas } = useDemoStore();
  const [seleccionadaId, setSeleccionadaId] = useState<string>(
    usuarioActual?.rol === 'gerente' ? usuarioActual.sucursalId : sucursales[0]?.id || 'suc-concepcion'
  );

  const visibles =
    usuarioActual?.rol === 'gerente'
      ? sucursales.filter((s) => s.id === usuarioActual.sucursalId)
      : sucursales;

  const detalle = visibles.find((s) => s.id === seleccionadaId) || visibles[0];
  const stockDetalle = vehiculos.filter((v) => v.sucursalId === detalle?.id && v.estado !== 'vendido');
  const equipoDetalle = empleados.filter((e) => e.sucursalId === detalle?.id);
  const ventasDetalle = ventas.filter((v) => v.sucursalId === detalle?.id);
  const facturacionDetalleArs = ventasDetalle.reduce(
    (acc, v) => acc + normalizarEnEquivalenteArs(v.precioFinal, v.moneda),
    0
  );

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Red comercial"
        title="Sucursales"
        subtitle="Elegí una sede para ver su stock, su equipo y cuánto facturó."
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {visibles.map((suc) => {
          const activa = suc.id === detalle?.id;
          const stockCount = vehiculos.filter((v) => v.sucursalId === suc.id && v.estado !== 'vendido').length;
          const gerente = empleados.find((e) => e.id === suc.gerenteId);
          return (
            <button
              key={suc.id}
              type="button"
              onClick={() => setSeleccionadaId(suc.id)}
              className={`text-left rounded-2xl border bg-white p-5 transition-all ${
                activa
                  ? 'border-red-500 ring-4 ring-red-500/10 shadow-lg'
                  : 'border-slate-200 hover:border-slate-300 hover:shadow-md'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <h2 className="font-display text-2xl font-bold text-slate-900 leading-tight">
                  {suc.nombre.replace('Sucursal ', '')}
                </h2>
                <span className="badge border-slate-200 bg-slate-100 text-slate-700">{stockCount} autos</span>
              </div>
              <p className="flex items-start gap-2 text-xs text-slate-600 mt-3">
                <MapPin className="h-3.5 w-3.5 text-red-600 shrink-0 mt-0.5" />
                {suc.direccion} · {suc.ciudad}
              </p>
              <p className="flex items-center gap-2 text-xs text-slate-500 mt-1.5">
                <Phone className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                {suc.telefono}
              </p>
              <p className="flex items-start gap-2 text-[11px] text-slate-500 mt-1.5">
                <Clock className="h-3.5 w-3.5 text-slate-400 shrink-0 mt-0.5" />
                {suc.horarios}
              </p>
              {gerente && (
                <div className="flex items-center gap-2.5 mt-4 pt-4 border-t border-slate-100">
                  <div className="h-8 w-8 overflow-hidden rounded-full">
                    <SellerPhoto empleado={gerente} variante="avatar" />
                  </div>
                  <div className="leading-tight">
                    <p className="text-xs font-bold text-slate-900">{gerente.nombre}</p>
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Gerente</p>
                  </div>
                </div>
              )}
            </button>
          );
        })}
      </div>

      {detalle && (
        <div className="card p-6 space-y-6 fade-in" key={detalle.id}>
          <div>
            <span className="eyebrow">Detalle</span>
            <h3 className="font-display text-3xl font-bold tracking-tight text-slate-900">{detalle.nombre}</h3>
            <p className="text-sm text-slate-500">
              {detalle.direccion} · {detalle.horarios}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <KpiCard etiqueta="Stock activo" valor={`${stockDetalle.length} vehículos`} icono={Car} tono="rojo" />
            <KpiCard etiqueta="Personal asignado" valor={`${equipoDetalle.length} personas`} icono={Users} tono="azul" />
            <KpiCard
              etiqueta="Ventas acumuladas"
              valor={formatPrecio(facturacionDetalleArs, 'ARS')}
              detalle={`${ventasDetalle.length} operaciones`}
              icono={BadgeDollarSign}
              tono="verde"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <h4 className="font-display text-lg font-bold text-slate-900 mb-3">Equipo de la sucursal</h4>
              <div className="space-y-2.5">
                {equipoDetalle.map((emp) => (
                  <div
                    key={emp.id}
                    className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/60 p-3"
                  >
                    <div className="h-11 w-11 shrink-0 overflow-hidden rounded-full">
                      <SellerPhoto empleado={emp} variante="avatar" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                        {emp.nombre}
                        {emp.id === detalle.gerenteId && <Crown className="h-3.5 w-3.5 text-amber-500" />}
                      </p>
                      <p className="text-xs text-slate-500">{emp.telefono}</p>
                    </div>
                    <StatusBadge valor={emp.rol} />
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="font-display text-lg font-bold text-slate-900 mb-3">Unidades en stock</h4>
              <div className="space-y-2.5 max-h-[22rem] overflow-y-auto pr-1">
                {stockDetalle.map((veh) => (
                  <div
                    key={veh.id}
                    className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/60 p-2.5"
                  >
                    <div className="h-12 w-20 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-white">
                      <CarPlaceholder
                        tipo={veh.tipo}
                        colorHex={veh.colorHex}
                        marca={veh.marca}
                        modelo={veh.modelo}
                        className="h-full w-full"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold text-slate-900 truncate">
                        {veh.marca} {veh.modelo}
                      </p>
                      <p className="text-xs text-slate-500">{veh.anio}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-slate-900">{formatPrecio(veh.precio, veh.moneda)}</p>
                      <StatusBadge valor={veh.estado} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
