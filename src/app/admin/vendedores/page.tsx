'use client';

import React, { useMemo, useState } from 'react';
import { Mail, Phone, Trophy, Users, BadgeDollarSign, Wallet } from 'lucide-react';
import { useDemoStore } from '@/context/DemoStoreContext';
import { formatPrecio, normalizarEnEquivalenteArs } from '@/utils/formatters';
import { PageHeader } from '@/components/ui/PageHeader';
import { KpiCard } from '@/components/ui/KpiCard';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { SellerPhoto } from '@/components/shared/SellerPhoto';

const ETIQUETA_ROL: Record<string, string> = {
  admin: 'Dueño / Administrador',
  gerente: 'Gerente de sucursal',
  vendedor: 'Vendedor',
};

export default function AdminVendedoresPage() {
  const { vendedoresVisiblesAdmin, sucursales, ventas } = useDemoStore();
  const [sucursalFiltro, setSucursalFiltro] = useState('');

  const filas = useMemo(() => {
    return vendedoresVisiblesAdmin
      .filter((emp) => !sucursalFiltro || emp.sucursalId === sucursalFiltro)
      .map((emp) => {
        const vtasEmp = ventas.filter((v) => v.vendedorId === emp.id);
        const volumenArs = vtasEmp.reduce(
          (acc, v) => acc + normalizarEnEquivalenteArs(v.precioFinal, v.moneda),
          0
        );
        const comisionArs = vtasEmp.reduce(
          (acc, v) => acc + normalizarEnEquivalenteArs(v.comisionVendedor, v.moneda),
          0
        );
        return { emp, cantidad: vtasEmp.length, volumenArs, comisionArs };
      });
  }, [vendedoresVisiblesAdmin, ventas, sucursalFiltro]);

  const totalVentas = filas.reduce((a, f) => a + f.cantidad, 0);
  const totalVolumen = filas.reduce((a, f) => a + f.volumenArs, 0);
  const totalComision = filas.reduce((a, f) => a + f.comisionArs, 0);
  const maxVolumen = Math.max(1, ...filas.map((f) => f.volumenArs));

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Personas"
        title="Equipo comercial"
        subtitle="Quién trabaja en cada sucursal, cuánto vendió y qué comisión generó."
        actions={
          <select
            aria-label="Filtrar por sucursal"
            value={sucursalFiltro}
            onChange={(e) => setSucursalFiltro(e.target.value)}
            className="field !py-2 text-sm font-semibold"
          >
            <option value="">Todas las sucursales</option>
            {sucursales.map((s) => (
              <option key={s.id} value={s.id}>
                {s.nombre}
              </option>
            ))}
          </select>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <KpiCard etiqueta="Integrantes" valor={String(filas.length)} detalle="Activos en el período" icono={Users} tono="azul" />
        <KpiCard
          etiqueta="Volumen vendido"
          valor={formatPrecio(totalVolumen, 'ARS')}
          detalle={`${totalVentas} operaciones`}
          icono={BadgeDollarSign}
          tono="verde"
        />
        <KpiCard
          etiqueta="Comisiones generadas"
          valor={formatPrecio(totalComision, 'ARS')}
          detalle="Equivalente en pesos"
          icono={Wallet}
          tono="ambar"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {filas.map(({ emp, cantidad, volumenArs, comisionArs }) => {
          const suc = sucursales.find((s) => s.id === emp.sucursalId);
          const lider = volumenArs > 0 && volumenArs === maxVolumen;
          return (
            <article key={emp.id} className="card card-hover overflow-hidden">
              <div className="relative h-40 bg-slate-100">
                <SellerPhoto empleado={emp} className="h-full w-full" />
                <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-slate-950/70 to-transparent" />
                <div className="absolute left-4 bottom-3 right-4 flex items-end justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-display text-xl font-bold text-white leading-tight truncate">{emp.nombre}</p>
                    <p className="text-[11px] font-semibold text-slate-200">
                      {suc?.nombre.replace('Sucursal ', '') || '—'}
                    </p>
                  </div>
                  {lider && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-1 text-[10px] font-bold text-slate-900">
                      <Trophy className="h-3 w-3" />
                      Top ventas
                    </span>
                  )}
                </div>
              </div>

              <div className="p-5 space-y-4">
                <StatusBadge valor={emp.rol} etiqueta={ETIQUETA_ROL[emp.rol] || emp.rol} />

                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-xl bg-slate-50 p-2.5">
                    <p className="font-display text-xl font-bold text-slate-900">{cantidad}</p>
                    <p className="text-[10px] font-semibold uppercase text-slate-500">Ventas</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-2.5 col-span-2">
                    <p className="font-display text-xl font-bold text-slate-900 truncate">
                      {formatPrecio(volumenArs, 'ARS')}
                    </p>
                    <p className="text-[10px] font-semibold uppercase text-slate-500">Volumen</p>
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-xl bg-emerald-50 px-3.5 py-2.5">
                  <span className="text-xs font-semibold text-emerald-800">
                    Comisión ({emp.porcentajeComision}%)
                  </span>
                  <span className="text-sm font-bold text-emerald-700">{formatPrecio(comisionArs, 'ARS')}</span>
                </div>

                <div className="space-y-1.5 text-xs text-slate-500 border-t border-slate-100 pt-3">
                  <p className="flex items-center gap-2">
                    <Mail className="h-3.5 w-3.5 text-slate-400" />
                    <span className="truncate">{emp.email}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Phone className="h-3.5 w-3.5 text-slate-400" />
                    {emp.telefono}
                  </p>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
