'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  BadgeDollarSign,
  UserPlus,
  Car,
  TrendingUp,
  ArrowUpRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { useDemoStore } from '@/context/DemoStoreContext';
import { formatPrecio, formatFecha, normalizarEnEquivalenteArs } from '@/utils/formatters';

export default function AdminDashboardPage() {
  const {
    usuarioActual,
    sucursales,
    empleados,
    vehiculosVisiblesAdmin,
    leadsVisiblesAdmin,
    ventasVisiblesAdmin,
    clientes,
  } = useDemoStore();

  const [filtroSucursal, setFiltroSucursal] = useState<string>('todas');

  const esAdmin = usuarioActual?.rol === 'admin';
  const sucursalActiva = esAdmin ? filtroSucursal : usuarioActual?.sucursalId || 'todas';

  const ventasFiltradas = useMemo(() => {
    if (sucursalActiva === 'todas') return ventasVisiblesAdmin;
    return ventasVisiblesAdmin.filter((v) => v.sucursalId === sucursalActiva);
  }, [ventasVisiblesAdmin, sucursalActiva]);

  const leadsFiltrados = useMemo(() => {
    if (sucursalActiva === 'todas') return leadsVisiblesAdmin;
    return leadsVisiblesAdmin.filter((l) => l.sucursalId === sucursalActiva);
  }, [leadsVisiblesAdmin, sucursalActiva]);

  const stockFiltrado = useMemo(() => {
    const base =
      sucursalActiva === 'todas'
        ? vehiculosVisiblesAdmin
        : vehiculosVisiblesAdmin.filter((v) => v.sucursalId === sucursalActiva);
    return base.filter((v) => v.estado !== 'vendido');
  }, [vehiculosVisiblesAdmin, sucursalActiva]);

  const ventasMesActual = useMemo(() => {
    return ventasFiltradas.filter((v) => v.fecha.startsWith('2026-11'));
  }, [ventasFiltradas]);

  const totalVentasArs = useMemo(() => {
    return ventasFiltradas.reduce(
      (acc, v) => acc + normalizarEnEquivalenteArs(v.precioFinal, v.moneda),
      0
    );
  }, [ventasFiltradas]);

  const ticketPromedioArs = useMemo(() => {
    if (ventasFiltradas.length === 0) return 0;
    return Math.round(totalVentasArs / ventasFiltradas.length);
  }, [totalVentasArs, ventasFiltradas.length]);

  const leadsNuevosCount = useMemo(
    () => leadsFiltrados.filter((l) => l.etapa === 'Nuevo').length,
    [leadsFiltrados]
  );

  // Gráfico por mes (últimos 6 meses)
  const datosPorMes = useMemo(() => {
    const meses = [
      { key: '2026-06', label: 'Jun' },
      { key: '2026-07', label: 'Jul' },
      { key: '2026-08', label: 'Ago' },
      { key: '2026-09', label: 'Sep' },
      { key: '2026-10', label: 'Oct' },
      { key: '2026-11', label: 'Nov' },
    ];
    return meses.map((m) => {
      const montoMillones = ventasFiltradas
        .filter((v) => v.fecha.startsWith(m.key))
        .reduce((acc, v) => acc + normalizarEnEquivalenteArs(v.precioFinal, v.moneda) / 1_000_000, 0);
      return {
        mes: m.label,
        millonesArs: Number(montoMillones.toFixed(1)),
      };
    });
  }, [ventasFiltradas]);

  // Gráfico por sucursal
  const datosPorSucursal = useMemo(() => {
    return sucursales.map((s) => {
      const montoMillones = ventasVisiblesAdmin
        .filter((v) => v.sucursalId === s.id)
        .reduce((acc, v) => acc + normalizarEnEquivalenteArs(v.precioFinal, v.moneda) / 1_000_000, 0);
      return {
        sucursal: s.nombre.replace('Sucursal ', ''),
        millonesArs: Number(montoMillones.toFixed(1)),
      };
    });
  }, [sucursales, ventasVisiblesAdmin]);

  // Ranking de vendedores
  const rankingVendedores = useMemo(() => {
    const vendedores = empleados.filter((e) => e.rol === 'vendedor');
    return vendedores
      .map((vend) => {
        const vtas = ventasVisiblesAdmin.filter((v) => v.vendedorId === vend.id);
        const totalArs = vtas.reduce(
          (acc, v) => acc + normalizarEnEquivalenteArs(v.precioFinal, v.moneda),
          0
        );
        const suc = sucursales.find((s) => s.id === vend.sucursalId);
        return {
          id: vend.id,
          nombre: vend.nombre,
          sucursal: suc?.nombre.replace('Sucursal ', '') || '',
          cantidadVentas: vtas.length,
          totalArs,
        };
      })
      .sort((a, b) => b.totalArs - a.totalArs);
  }, [empleados, ventasVisiblesAdmin, sucursales]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold uppercase text-slate-900">
            Dashboard de gestión
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Resumen comercial y operativo · Valores consolidados en ARS de referencia
          </p>
        </div>

        {esAdmin && (
          <div className="flex items-center gap-2">
            <label htmlFor="dash-sucursal" className="text-xs font-semibold text-slate-600">
              Sucursal:
            </label>
            <select
              id="dash-sucursal"
              value={filtroSucursal}
              onChange={(e) => setFiltroSucursal(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800"
            >
              <option value="todas">Todas las sucursales</option>
              {sucursales.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nombre}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">Ventas del mes (Nov)</span>
            <BadgeDollarSign className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="font-display text-2xl sm:text-3xl font-extrabold text-slate-950 mt-2">
            {ventasMesActual.length} operaciones
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Acumulado período: {formatPrecio(totalVentasArs, 'ARS')}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">Leads nuevos</span>
            <UserPlus className="h-4 w-4 text-red-600" />
          </div>
          <p className="font-display text-2xl sm:text-3xl font-extrabold text-slate-950 mt-2">
            {leadsNuevosCount}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Total en pipeline: {leadsFiltrados.length} leads
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">Autos en stock</span>
            <Car className="h-4 w-4 text-slate-700" />
          </div>
          <p className="font-display text-2xl sm:text-3xl font-extrabold text-slate-950 mt-2">
            {stockFiltrado.length} unidades
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Disponibles y reservados activos
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">Ticket promedio</span>
            <TrendingUp className="h-4 w-4 text-amber-600" />
          </div>
          <p className="font-display text-2xl sm:text-3xl font-extrabold text-slate-950 mt-2">
            {formatPrecio(ticketPromedioArs, 'ARS')}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Sobre {ventasFiltradas.length} ventas registradas
          </p>
        </div>
      </div>

      {/* Gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="font-display text-lg font-bold uppercase text-slate-900 mb-1">
            Ventas por mes (en millones ARS)
          </h2>
          <p className="text-xs text-slate-500 mb-4">Evolución de los últimos 6 meses</p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={datosPorMes}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="mes" tick={{ fontSize: 12, fill: '#475569' }} />
                <YAxis tick={{ fontSize: 12, fill: '#475569' }} />
                <Tooltip />
                <Bar dataKey="millonesArs" name="Millones ARS" fill="#DC2626" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="font-display text-lg font-bold uppercase text-slate-900 mb-1">
            Ventas por sucursal (en millones ARS)
          </h2>
          <p className="text-xs text-slate-500 mb-4">Comparativa entre Concepción, Aguilares y Monteros</p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={datosPorSucursal}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="sucursal" tick={{ fontSize: 12, fill: '#475569' }} />
                <YAxis tick={{ fontSize: 12, fill: '#475569' }} />
                <Tooltip />
                <Bar dataKey="millonesArs" name="Millones ARS" fill="#0F172A" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Ranking y últimos movimientos */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-bold uppercase text-slate-900">
              Ranking de vendedores
            </h2>
            <Link href="/admin/vendedores" className="text-xs font-semibold text-red-600 hover:underline">
              Ver equipo
            </Link>
          </div>

          <div className="space-y-3">
            {rankingVendedores.slice(0, 5).map((item, idx) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-lg border border-slate-100 bg-slate-50/70 p-3 text-xs"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-900 text-white font-bold shrink-0">
                    {idx + 1}
                  </span>
                  <div className="truncate">
                    <p className="font-bold text-slate-900 truncate">{item.nombre}</p>
                    <p className="text-[11px] text-slate-500">
                      {item.sucursal} · {item.cantidadVentas} {item.cantidadVentas === 1 ? 'venta' : 'ventas'}
                    </p>
                  </div>
                </div>
                <span className="font-bold text-slate-900 shrink-0">
                  {formatPrecio(item.totalArs, 'ARS')}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-bold uppercase text-slate-900">
              Últimas ventas registradas
            </h2>
            <Link href="/admin/ventas" className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline">
              Ir a ventas <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 uppercase">
                  <th className="py-2.5 pr-3">Fecha</th>
                  <th className="py-2.5 pr-3">Cliente</th>
                  <th className="py-2.5 pr-3">Pago</th>
                  <th className="py-2.5 text-right">Monto</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {ventasFiltradas.slice(0, 6).map((v) => {
                  const cli = clientes.find((c) => c.id === v.clienteId);
                  return (
                    <tr key={v.id}>
                      <td className="py-2.5 pr-3 text-slate-600 whitespace-nowrap">{formatFecha(v.fecha)}</td>
                      <td className="py-2.5 pr-3 font-semibold text-slate-900">{cli?.nombre || 'Cliente'}</td>
                      <td className="py-2.5 pr-3 text-slate-600">{v.formaPago}</td>
                      <td className="py-2.5 text-right font-bold text-slate-950 whitespace-nowrap">
                        {formatPrecio(v.precioFinal, v.moneda)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
