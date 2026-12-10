'use client';

import React, { useState } from 'react';
import { MapPin, Phone, Clock, Car, Users, BadgeDollarSign } from 'lucide-react';
import { useDemoStore } from '@/context/DemoStoreContext';
import { formatPrecio, normalizarEnEquivalenteArs } from '@/utils/formatters';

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
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold uppercase text-slate-900">
          Sucursales
        </h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Detalle de stock, equipo y ventas por sede
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {visibles.map((suc) => {
          const activa = suc.id === detalle?.id;
          const stockCount = vehiculos.filter((v) => v.sucursalId === suc.id && v.estado !== 'vendido').length;
          return (
            <button
              key={suc.id}
              type="button"
              onClick={() => setSeleccionadaId(suc.id)}
              className={`text-left rounded-xl border p-5 transition-colors ${
                activa
                  ? 'border-red-600 bg-white ring-1 ring-red-600'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-slate-900">{suc.nombre}</h2>
                <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-700">
                  {stockCount} autos
                </span>
              </div>
              <p className="flex items-center gap-1.5 text-xs text-slate-600 mt-2">
                <MapPin className="h-3.5 w-3.5 text-red-600 shrink-0" />
                {suc.direccion} · {suc.ciudad}
              </p>
              <p className="flex items-center gap-1.5 text-xs text-slate-500 mt-1">
                <Phone className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                {suc.telefono}
              </p>
              <p className="flex items-center gap-1.5 text-[11px] text-slate-500 mt-1">
                <Clock className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                {suc.horarios}
              </p>
            </button>
          );
        })}
      </div>

      {detalle && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
            <div>
              <h3 className="font-display text-2xl font-bold uppercase text-slate-900">
                Detalle: {detalle.nombre}
              </h3>
              <p className="text-xs text-slate-500">{detalle.direccion} · {detalle.horarios}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-lg bg-slate-50 border border-slate-200 p-4">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                <Car className="h-4 w-4 text-red-600" /> Stock activo
              </span>
              <p className="font-display text-2xl font-extrabold text-slate-900 mt-1">
                {stockDetalle.length} vehículos
              </p>
            </div>
            <div className="rounded-lg bg-slate-50 border border-slate-200 p-4">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                <Users className="h-4 w-4 text-slate-700" /> Personal asignado
              </span>
              <p className="font-display text-2xl font-extrabold text-slate-900 mt-1">
                {equipoDetalle.length} integrantes
              </p>
            </div>
            <div className="rounded-lg bg-slate-50 border border-slate-200 p-4">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                <BadgeDollarSign className="h-4 w-4 text-emerald-600" /> Ventas acumuladas
              </span>
              <p className="font-display text-2xl font-extrabold text-slate-900 mt-1">
                {formatPrecio(facturacionDetalleArs, 'ARS')}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
            <div>
              <h4 className="font-bold uppercase text-slate-800 mb-2.5">Equipo de la sucursal</h4>
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
                {equipoDetalle.map((emp) => (
                  <div key={emp.id} className="p-3 flex items-center justify-between">
                    <div>
                      <p className="font-bold text-slate-900">{emp.nombre}</p>
                      <p className="text-[11px] text-slate-500 capitalize">{emp.rol}</p>
                    </div>
                    <span className="text-slate-600">{emp.telefono}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="font-bold uppercase text-slate-800 mb-2.5">Unidades en stock</h4>
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg max-h-64 overflow-y-auto">
                {stockDetalle.map((veh) => (
                  <div key={veh.id} className="p-3 flex items-center justify-between">
                    <div>
                      <p className="font-bold text-slate-900">
                        {veh.marca} {veh.modelo} ({veh.anio})
                      </p>
                      <p className="text-[11px] text-slate-500 capitalize">{veh.estado}</p>
                    </div>
                    <span className="font-bold text-slate-900">
                      {formatPrecio(veh.precio, veh.moneda)}
                    </span>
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
