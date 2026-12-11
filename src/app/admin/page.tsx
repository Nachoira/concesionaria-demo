'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  BadgeDollarSign,
  UserPlus,
  Car,
  Receipt,
  ArrowUpRight,
  CalendarClock,
  Trophy,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { useDemoStore } from '@/context/DemoStoreContext';
import { formatPrecio, formatFecha, normalizarEnEquivalenteArs } from '@/utils/formatters';
import { PageHeader } from '@/components/ui/PageHeader';
import { KpiCard } from '@/components/ui/KpiCard';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { SellerPhoto } from '@/components/shared/SellerPhoto';
import { EtapaLead } from '@/types';

const ETAPAS: Array<{ etapa: EtapaLead; color: string }> = [
  { etapa: 'Nuevo', color: '#0EA5E9' },
  { etapa: 'Contactado', color: '#6366F1' },
  { etapa: 'Visita/Test drive', color: '#F59E0B' },
  { etapa: 'Negociación', color: '#F97316' },
  { etapa: 'Cerrado ganado', color: '#10B981' },
  { etapa: 'Perdido', color: '#94A3B8' },
];

const COLORES_PAGO = ['#DC2626', '#0F172A', '#F59E0B'];

const tooltipStyle = {
  borderRadius: 12,
  border: '1px solid #E2E8F0',
  boxShadow: '0 10px 30px -10px rgba(15,23,42,0.25)',
  fontSize: 12,
};

function formatMillones(n: number): string {
  return `$ ${(n / 1_000_000).toLocaleString('es-AR', { maximumFractionDigits: 1 })} M`;
}

function saludo(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Buen día';
  if (h < 20) return 'Buenas tardes';
  return 'Buenas noches';
}

export default function AdminDashboardPage() {
  const {
    usuarioActual,
    sucursales,
    empleados,
    vehiculosVisiblesAdmin,
    leadsVisiblesAdmin,
    ventasVisiblesAdmin,
    agendaVisibleAdmin,
    clientes,
    vehiculos,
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

  const ventasMesActual = useMemo(
    () => ventasFiltradas.filter((v) => v.fecha.startsWith('2026-11')),
    [ventasFiltradas]
  );

  const totalVentasArs = useMemo(
    () =>
      ventasFiltradas.reduce((acc, v) => acc + normalizarEnEquivalenteArs(v.precioFinal, v.moneda), 0),
    [ventasFiltradas]
  );

  const ticketPromedioArs = ventasFiltradas.length ? Math.round(totalVentasArs / ventasFiltradas.length) : 0;
  const leadsNuevosCount = leadsFiltrados.filter((l) => l.etapa === 'Nuevo').length;
  const reservados = stockFiltrado.filter((v) => v.estado === 'reservado').length;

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
      const delMes = ventasFiltradas.filter((v) => v.fecha.startsWith(m.key));
      const monto = delMes.reduce(
        (acc, v) => acc + normalizarEnEquivalenteArs(v.precioFinal, v.moneda) / 1_000_000,
        0
      );
      return { mes: m.label, millonesArs: Number(monto.toFixed(1)), operaciones: delMes.length };
    });
  }, [ventasFiltradas]);

  const datosPorSucursal = useMemo(
    () =>
      sucursales.map((s) => {
        const monto = ventasVisiblesAdmin
          .filter((v) => v.sucursalId === s.id)
          .reduce((acc, v) => acc + normalizarEnEquivalenteArs(v.precioFinal, v.moneda) / 1_000_000, 0);
        return { sucursal: s.nombre.replace('Sucursal ', ''), millonesArs: Number(monto.toFixed(1)) };
      }),
    [sucursales, ventasVisiblesAdmin]
  );

  const datosFormaPago = useMemo(() => {
    const formas = ['Contado', 'Financiado', 'Permuta + Efectivo'] as const;
    return formas
      .map((f) => ({ name: f, value: ventasFiltradas.filter((v) => v.formaPago === f).length }))
      .filter((d) => d.value > 0);
  }, [ventasFiltradas]);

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
          emp: vend,
          sucursal: suc?.nombre.replace('Sucursal ', '') || '',
          cantidadVentas: vtas.length,
          totalArs,
        };
      })
      .sort((a, b) => b.totalArs - a.totalArs);
  }, [empleados, ventasVisiblesAdmin, sucursales]);

  const maxRanking = Math.max(1, ...rankingVendedores.map((r) => r.totalArs));

  const pipeline = useMemo(() => {
    const total = Math.max(1, leadsFiltrados.length);
    return ETAPAS.map((e) => {
      const cantidad = leadsFiltrados.filter((l) => l.etapa === e.etapa).length;
      return { ...e, cantidad, pct: Math.round((cantidad / total) * 100) };
    });
  }, [leadsFiltrados]);

  const proximasCitas = useMemo(() => {
    const base =
      sucursalActiva === 'todas'
        ? agendaVisibleAdmin
        : agendaVisibleAdmin.filter((c) => c.sucursalId === sucursalActiva);
    return base
      .filter((c) => c.estado === 'Pendiente')
      .sort((a, b) => `${a.fecha} ${a.hora}`.localeCompare(`${b.fecha} ${b.hora}`))
      .slice(0, 4);
  }, [agendaVisibleAdmin, sucursalActiva]);

  const nombrePila = usuarioActual?.nombre.split(' ')[0] || '';

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={`${saludo()}, ${nombrePila}`}
        title="Así viene el negocio"
        subtitle="Resumen comercial y operativo. Los importes en dólares se convierten a pesos de referencia."
        actions={
          esAdmin ? (
            <select
              id="dash-sucursal"
              aria-label="Filtrar por sucursal"
              value={filtroSucursal}
              onChange={(e) => setFiltroSucursal(e.target.value)}
              className="field !py-2 text-sm font-semibold"
            >
              <option value="todas">Todas las sucursales</option>
              {sucursales.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nombre}
                </option>
              ))}
            </select>
          ) : undefined
        }
      />

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <KpiCard
          etiqueta="Facturación (últimos 6 meses)"
          valor={formatMillones(totalVentasArs)}
          detalle={`Ticket promedio ${formatPrecio(ticketPromedioArs, 'ARS')}`}
          icono={BadgeDollarSign}
          tono="verde"
        />
        <KpiCard
          etiqueta="Ventas de noviembre"
          valor={String(ventasMesActual.length)}
          detalle={`operaciones · ${ventasFiltradas.length} en el período`}
          icono={Receipt}
          tono="rojo"
        />
        <KpiCard
          etiqueta="Posibles clientes nuevos"
          valor={String(leadsNuevosCount)}
          detalle={`${leadsFiltrados.length} leads en el pipeline`}
          icono={UserPlus}
          tono="azul"
        />
        <KpiCard
          etiqueta="Unidades en stock"
          valor={String(stockFiltrado.length)}
          detalle={`${reservados} reservadas`}
          icono={Car}
          tono="gris"
        />
      </div>

      {/* Gráficos principales */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="card lg:col-span-8 p-6">
          <div className="flex items-start justify-between gap-3 mb-5">
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900">Evolución de ventas</h2>
              <p className="text-xs text-slate-500">En millones de pesos · últimos 6 meses</p>
            </div>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={datosPorMes} margin={{ left: -10, right: 8, top: 8 }}>
                <defs>
                  <linearGradient id="gradVentas" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#DC2626" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#DC2626" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="mes" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => [`$ ${v} M`, 'Facturación']} />
                <Area
                  type="monotone"
                  dataKey="millonesArs"
                  name="Millones ARS"
                  stroke="#DC2626"
                  strokeWidth={3}
                  fill="url(#gradVentas)"
                  dot={{ r: 4, fill: '#fff', stroke: '#DC2626', strokeWidth: 2 }}
                  activeDot={{ r: 6 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card lg:col-span-4 p-6">
          <h2 className="font-display text-xl font-bold text-slate-900">Formas de pago</h2>
          <p className="text-xs text-slate-500 mb-2">Cómo compran tus clientes</p>
          {datosFormaPago.length === 0 ? (
            <p className="text-sm text-slate-400 py-16 text-center">Sin ventas en el período</p>
          ) : (
            <>
              <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={datosFormaPago}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={52}
                      outerRadius={78}
                      paddingAngle={3}
                      stroke="none"
                    >
                      {datosFormaPago.map((d, i) => (
                        <Cell key={d.name} fill={COLORES_PAGO[i % COLORES_PAGO.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={tooltipStyle} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <ul className="space-y-2 mt-2">
                {datosFormaPago.map((d, i) => (
                  <li key={d.name} className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-2 text-slate-600">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ background: COLORES_PAGO[i % COLORES_PAGO.length] }}
                      />
                      {d.name}
                    </span>
                    <span className="font-bold text-slate-900">{d.value}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>

      {/* Ranking y últimas ventas */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="card lg:col-span-5 p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display text-xl font-bold text-slate-900 inline-flex items-center gap-2">
              <Trophy className="h-5 w-5 text-amber-500" />
              Ranking de vendedores
            </h2>
            <Link href="/admin/vendedores" className="text-xs font-semibold text-red-600 hover:underline">
              Ver equipo
            </Link>
          </div>

          <div className="space-y-4">
            {rankingVendedores.slice(0, 5).map((item, idx) => (
              <div key={item.emp.id} className="flex items-center gap-3">
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                    idx === 0 ? 'bg-amber-400 text-slate-900' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {idx + 1}
                </span>
                <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full">
                  <SellerPhoto empleado={item.emp} variante="avatar" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-bold text-slate-900 truncate">{item.emp.nombre}</p>
                    <p className="text-xs font-bold text-slate-900 shrink-0">
                      {formatPrecio(item.totalArs, 'ARS')}
                    </p>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full rounded-full bg-slate-100">
                    <div
                      className="h-1.5 rounded-full bg-gradient-to-r from-red-600 to-red-400"
                      style={{ width: `${Math.max(6, (item.totalArs / maxRanking) * 100)}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">
                    {item.sucursal} · {item.cantidadVentas} {item.cantidadVentas === 1 ? 'venta' : 'ventas'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card lg:col-span-7 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-xl font-bold text-slate-900">Últimas ventas</h2>
            <Link
              href="/admin/ventas"
              className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline"
            >
              Ir a ventas <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto -mx-2">
            <table className="table-pro">
              <thead>
                <tr>
                  <th className="py-2.5 px-2">Fecha</th>
                  <th className="py-2.5 px-2">Cliente</th>
                  <th className="py-2.5 px-2">Vehículo</th>
                  <th className="py-2.5 px-2 text-right">Monto</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {ventasFiltradas.slice(0, 6).map((v) => {
                  const cli = clientes.find((c) => c.id === v.clienteId);
                  const veh = vehiculos.find((x) => x.id === v.vehiculoId);
                  return (
                    <tr key={v.id}>
                      <td className="py-3 px-2 text-slate-500 whitespace-nowrap text-xs">{formatFecha(v.fecha)}</td>
                      <td className="py-3 px-2">
                        <p className="font-semibold text-slate-900 text-sm">{cli?.nombre || 'Cliente'}</p>
                        <p className="text-[11px] text-slate-500">{v.formaPago}</p>
                      </td>
                      <td className="py-3 px-2 text-xs text-slate-600">
                        {veh ? `${veh.marca} ${veh.modelo}` : '—'}
                      </td>
                      <td className="py-3 px-2 text-right font-bold text-slate-950 whitespace-nowrap text-sm">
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

      {/* Sucursales, pipeline, agenda */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card p-6">
          <h2 className="font-display text-xl font-bold text-slate-900">Ventas por sucursal</h2>
          <p className="text-xs text-slate-500 mb-4">En millones de pesos</p>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={datosPorSucursal} margin={{ left: -14, right: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="sucursal" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: '#F1F5F9' }} />
                <Bar dataKey="millonesArs" name="Millones ARS" fill="#0F172A" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-slate-900">Pipeline de leads</h2>
            <Link href="/admin/leads" className="text-xs font-semibold text-red-600 hover:underline">
              Abrir tablero
            </Link>
          </div>
          <p className="text-xs text-slate-500 mb-4">Dónde está cada posible cliente</p>
          <div className="space-y-3">
            {pipeline.map((p) => (
              <div key={p.etapa}>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-semibold text-slate-700">{p.etapa}</span>
                  <span className="font-bold text-slate-900">{p.cantidad}</span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-100">
                  <div
                    className="h-2 rounded-full"
                    style={{ width: `${Math.max(p.cantidad ? 6 : 0, p.pct)}%`, background: p.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-slate-900">Próximas visitas</h2>
            <Link href="/admin/agenda" className="text-xs font-semibold text-red-600 hover:underline">
              Ver agenda
            </Link>
          </div>
          <p className="text-xs text-slate-500 mb-4">Test drives y tasaciones pendientes</p>
          {proximasCitas.length === 0 ? (
            <p className="text-sm text-slate-400 py-10 text-center">No hay visitas pendientes</p>
          ) : (
            <ul className="space-y-3">
              {proximasCitas.map((c) => (
                <li key={c.id} className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-red-600 shadow-sm">
                    <CalendarClock className="h-4.5 w-4.5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-slate-900 truncate">{c.clienteNombre}</p>
                    <p className="text-[11px] text-slate-500">
                      {formatFecha(c.fecha)} · {c.hora} hs
                    </p>
                  </div>
                  <StatusBadge valor="Pendiente" etiqueta={c.tipo} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
