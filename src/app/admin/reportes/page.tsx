'use client';

import React, { useMemo, useState } from 'react';
import { Download, Receipt, BadgeDollarSign, Wallet } from 'lucide-react';
import { KpiCard } from '@/components/ui/KpiCard';
import { useDemoStore } from '@/context/DemoStoreContext';
import { formatPrecio, formatFecha, normalizarEnEquivalenteArs } from '@/utils/formatters';
import { descargarCsv } from '@/utils/exportCsv';

export default function AdminReportesPage() {
  const { ventasVisiblesAdmin, sucursales, empleados, vehiculos, clientes } = useDemoStore();

  const [periodo, setPeriodo] = useState<string>('todos');
  const [sucursalId, setSucursalId] = useState<string>('todas');
  const [vendedorId, setVendedorId] = useState<string>('todos');

  const ventasFiltradas = useMemo(() => {
    return ventasVisiblesAdmin.filter((v) => {
      if (periodo !== 'todos' && !v.fecha.startsWith(periodo)) return false;
      if (sucursalId !== 'todas' && v.sucursalId !== sucursalId) return false;
      if (vendedorId !== 'todos' && v.vendedorId !== vendedorId) return false;
      return true;
    });
  }, [ventasVisiblesAdmin, periodo, sucursalId, vendedorId]);

  const totalArs = useMemo(
    () =>
      ventasFiltradas.reduce(
        (acc, v) => acc + normalizarEnEquivalenteArs(v.precioFinal, v.moneda),
        0
      ),
    [ventasFiltradas]
  );

  const totalComisionesArs = useMemo(
    () =>
      ventasFiltradas.reduce(
        (acc, v) => acc + normalizarEnEquivalenteArs(v.comisionVendedor, v.moneda),
        0
      ),
    [ventasFiltradas]
  );

  const handleExportar = () => {
    const headers = [
      'ID Venta',
      'Fecha',
      'Sucursal',
      'Vendedor',
      'Cliente',
      'Vehiculo',
      'Forma de Pago',
      'Moneda',
      'Precio Final',
      'Comision',
      'Estado',
    ];

    const rows = ventasFiltradas.map((v) => {
      const suc = sucursales.find((s) => s.id === v.sucursalId)?.nombre || '';
      const vend = empleados.find((e) => e.id === v.vendedorId)?.nombre || '';
      const cli = clientes.find((c) => c.id === v.clienteId)?.nombre || '';
      const vehObj = vehiculos.find((item) => item.id === v.vehiculoId);
      const vehStr = vehObj ? `${vehObj.marca} ${vehObj.modelo} (${vehObj.anio})` : '';

      return [
        v.id,
        v.fecha,
        suc,
        vend,
        cli,
        vehStr,
        v.formaPago,
        v.moneda,
        v.precioFinal,
        v.comisionVendedor,
        v.estado,
      ];
    });

    descargarCsv(`reporte-ventas-${periodo}`, headers, rows);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="eyebrow">Análisis</span>
          <h1 className="page-title">
            Reportes y exportación CSV
          </h1>
          <p className="page-sub">
            Filtrá ventas por período, sucursal y vendedor y descargá el detalle en CSV
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportar}
          className="inline-flex items-center gap-2 btn btn-dark"
        >
          <Download className="h-4 w-4" />
          Exportar CSV ({ventasFiltradas.length})
        </button>
      </div>

      {/* Filtros */}
      <div className="card p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
        <div>
          <label className="label">Período</label>
          <select
            value={periodo}
            onChange={(e) => setPeriodo(e.target.value)}
            className="w-full field"
          >
            <option value="todos">Últimos 6 meses (Todo)</option>
            <option value="2026-11">Noviembre 2026</option>
            <option value="2026-10">Octubre 2026</option>
            <option value="2026-09">Septiembre 2026</option>
            <option value="2026-08">Agosto 2026</option>
            <option value="2026-07">Julio 2026</option>
            <option value="2026-06">Junio 2026</option>
          </select>
        </div>

        <div>
          <label className="label">Sucursal</label>
          <select
            value={sucursalId}
            onChange={(e) => setSucursalId(e.target.value)}
            className="w-full field"
          >
            <option value="todas">Todas las sucursales</option>
            {sucursales.map((s) => (
              <option key={s.id} value={s.id}>
                {s.nombre}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="label">Vendedor</label>
          <select
            value={vendedorId}
            onChange={(e) => setVendedorId(e.target.value)}
            className="w-full field"
          >
            <option value="todos">Todos los vendedores</option>
            {empleados
              .filter((e) => e.rol === 'vendedor')
              .map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.nombre}
                </option>
              ))}
          </select>
        </div>
      </div>

      {/* Resumen */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <KpiCard etiqueta="Operaciones" valor={String(ventasFiltradas.length)} detalle="Ventas del filtro elegido" icono={Receipt} tono="rojo" />
        <KpiCard etiqueta="Total vendido (ARS eq.)" valor={formatPrecio(totalArs, 'ARS')} icono={BadgeDollarSign} tono="verde" />
        <KpiCard etiqueta="Comisiones (ARS eq.)" valor={formatPrecio(totalComisionesArs, 'ARS')} icono={Wallet} tono="ambar" />
      </div>

      {/* Tabla */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="table-pro">
            <thead>
              <tr>
                <th className="py-3 px-4">Fecha</th>
                <th className="py-3 px-3">Sucursal</th>
                <th className="py-3 px-3">Vendedor</th>
                <th className="py-3 px-3">Cliente</th>
                <th className="py-3 px-3">Pago</th>
                <th className="py-3 px-4 text-right">Precio Final</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {ventasFiltradas.map((v) => {
                const suc = sucursales.find((s) => s.id === v.sucursalId);
                const vend = empleados.find((e) => e.id === v.vendedorId);
                const cli = clientes.find((c) => c.id === v.clienteId);
                return (
                  <tr key={v.id}>
                    <td className="py-3 px-4 whitespace-nowrap text-slate-600">{formatFecha(v.fecha)}</td>
                    <td className="py-3 px-3 text-slate-700">{suc?.nombre.replace('Sucursal ', '')}</td>
                    <td className="py-3 px-3 font-semibold text-slate-900">{vend?.nombre}</td>
                    <td className="py-3 px-3 text-slate-700">{cli?.nombre}</td>
                    <td className="py-3 px-3 text-slate-600">{v.formaPago}</td>
                    <td className="py-3 px-4 text-right font-bold text-slate-950 whitespace-nowrap">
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
  );
}
