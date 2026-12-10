'use client';

import React, { useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { useDemoStore } from '@/context/DemoStoreContext';
import { FormaPago, Moneda, EstadoVenta } from '@/types';
import { formatPrecio, formatFecha } from '@/utils/formatters';
import { Modal } from '@/components/ui/Modal';

const FORMAS_PAGO: FormaPago[] = ['Contado', 'Financiado', 'Permuta + Efectivo'];

export default function AdminVentasPage() {
  const {
    usuarioActual,
    ventasVisiblesAdmin,
    vehiculos,
    clientes,
    empleados,
    sucursales,
    registrarVenta,
    actualizarEstadoVenta,
  } = useDemoStore();

  const disponiblesParaVenta = useMemo(
    () => vehiculos.filter((v) => v.estado !== 'vendido'),
    [vehiculos]
  );

  const vendedoresActivos = useMemo(
    () => empleados.filter((e) => e.rol === 'vendedor' && e.activo),
    [empleados]
  );

  const [modalOpen, setModalOpen] = useState(false);
  const [vehiculoId, setVehiculoId] = useState(disponiblesParaVenta[0]?.id || '');
  const [clienteId, setClienteId] = useState(clientes[0]?.id || '');
  const [vendedorId, setVendedorId] = useState(
    usuarioActual?.rol === 'vendedor' ? usuarioActual.id : vendedoresActivos[0]?.id || 'emp-4'
  );
  const [sucursalId, setSucursalId] = useState(usuarioActual?.sucursalId || 'suc-concepcion');
  const [precioFinal, setPrecioFinal] = useState<number>(
    disponiblesParaVenta[0]?.precio || 25000000
  );
  const [moneda, setMoneda] = useState<Moneda>(disponiblesParaVenta[0]?.moneda || 'ARS');
  const [formaPago, setFormaPago] = useState<FormaPago>('Contado');
  const [estado, setEstado] = useState<EstadoVenta>('Completada');
  const [notas, setNotas] = useState('');
  const [aviso, setAviso] = useState('');

  const handleSeleccionVehiculo = (id: string) => {
    setVehiculoId(id);
    const encontrado = vehiculos.find((v) => v.id === id);
    if (encontrado) {
      setPrecioFinal(encontrado.precio);
      setMoneda(encontrado.moneda);
      setSucursalId(encontrado.sucursalId);
    }
  };

  const vendedorSeleccionado = empleados.find((e) => e.id === vendedorId);
  const comisionEstimada = Math.round(
    (precioFinal * (vendedorSeleccionado?.porcentajeComision ?? 3)) / 100
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vehiculoId || !clienteId || !vendedorId || precioFinal <= 0) return;

    registrarVenta({
      vehiculoId,
      clienteId,
      vendedorId,
      sucursalId,
      precioFinal,
      moneda,
      formaPago,
      estado,
      notas,
    });

    setModalOpen(false);
    setNotas('');
    setAviso('Venta registrada, comisión calculada y vehículo marcado como "vendido".');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold uppercase text-slate-900">
            Ventas
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Registro de operaciones, cálculo de comisión y actualización automática de stock
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            const first = disponiblesParaVenta[0];
            if (first) {
              setVehiculoId(first.id);
              setPrecioFinal(first.precio);
              setMoneda(first.moneda);
              setSucursalId(first.sucursalId);
            }
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-2 rounded-lg bg-red-600 hover:bg-red-700 px-4 py-2.5 text-xs font-bold text-white"
        >
          <Plus className="h-4 w-4" />
          Registrar venta
        </button>
      </div>

      {aviso && (
        <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs font-semibold text-emerald-800 flex items-center justify-between">
          <span>{aviso}</span>
          <button type="button" onClick={() => setAviso('')} className="underline">
            Cerrar
          </button>
        </div>
      )}

      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 uppercase">
                <th className="py-3 px-4">Fecha</th>
                <th className="py-3 px-3">Vehículo / Cliente</th>
                <th className="py-3 px-3">Vendedor / Sucursal</th>
                <th className="py-3 px-3">Pago</th>
                <th className="py-3 px-3 text-right">Precio Final</th>
                <th className="py-3 px-3 text-right">Comisión</th>
                <th className="py-3 px-4">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {ventasVisiblesAdmin.map((v) => {
                const veh = vehiculos.find((item) => item.id === v.vehiculoId);
                const cli = clientes.find((item) => item.id === v.clienteId);
                const vend = empleados.find((item) => item.id === v.vendedorId);
                const suc = sucursales.find((item) => item.id === v.sucursalId);

                return (
                  <tr key={v.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-4 whitespace-nowrap text-slate-600">{formatFecha(v.fecha)}</td>
                    <td className="py-3.5 px-3">
                      <p className="font-bold text-slate-900">
                        {veh ? `${veh.marca} ${veh.modelo} (${veh.anio})` : 'Unidad'}
                      </p>
                      <p className="text-[11px] text-slate-500">Cliente: {cli?.nombre || '-'}</p>
                    </td>
                    <td className="py-3.5 px-3">
                      <p className="font-semibold text-slate-800">{vend?.nombre || '-'}</p>
                      <p className="text-[11px] text-slate-500">
                        {suc?.nombre.replace('Sucursal ', '') || '-'}
                      </p>
                    </td>
                    <td className="py-3.5 px-3 text-slate-700 whitespace-nowrap">{v.formaPago}</td>
                    <td className="py-3.5 px-3 text-right font-bold text-slate-950 whitespace-nowrap">
                      {formatPrecio(v.precioFinal, v.moneda)}
                    </td>
                    <td className="py-3.5 px-3 text-right font-semibold text-emerald-700 whitespace-nowrap">
                      {formatPrecio(v.comisionVendedor, v.moneda)}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <select
                        aria-label={`Estado de venta ${v.id}`}
                        value={v.estado}
                        onChange={(e) => {
                          actualizarEstadoVenta(v.id, e.target.value as EstadoVenta);
                          setAviso('Estado de venta actualizado.');
                        }}
                        className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-semibold"
                      >
                        <option value="Completada">Completada</option>
                        <option value="Pendiente entrega">Pendiente entrega</option>
                      </select>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Registrar nueva venta">
        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Vehículo disponible *</label>
            <select
              required
              value={vehiculoId}
              onChange={(e) => handleSeleccionVehiculo(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              {disponiblesParaVenta.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.marca} {v.modelo} ({v.anio}) — {formatPrecio(v.precio, v.moneda)}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Cliente *</label>
              <select
                required
                value={clienteId}
                onChange={(e) => setClienteId(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                {clientes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nombre} ({c.dni})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Vendedor *</label>
              <select
                disabled={usuarioActual?.rol === 'vendedor'}
                value={vendedorId}
                onChange={(e) => setVendedorId(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                {vendedoresActivos.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.nombre} ({emp.porcentajeComision}%)
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Moneda</label>
              <select
                value={moneda}
                onChange={(e) => setMoneda(e.target.value as Moneda)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="ARS">ARS ($)</option>
                <option value="USD">USD</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Precio final *</label>
              <input
                type="number"
                required
                min={1}
                value={precioFinal}
                onChange={(e) => setPrecioFinal(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Forma de pago</label>
              <select
                value={formaPago}
                onChange={(e) => setFormaPago(e.target.value as FormaPago)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                {FORMAS_PAGO.map((fp) => (
                  <option key={fp} value={fp}>
                    {fp}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Sucursal</label>
              <select
                value={sucursalId}
                onChange={(e) => setSucursalId(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                {sucursales.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nombre}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Estado de la venta</label>
              <select
                value={estado}
                onChange={(e) => setEstado(e.target.value as EstadoVenta)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="Completada">Completada</option>
                <option value="Pendiente entrega">Pendiente entrega</option>
              </select>
            </div>
          </div>

          <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 flex items-center justify-between">
            <span className="text-slate-600 font-medium">Comisión calculada del vendedor:</span>
            <span className="font-bold text-emerald-700 text-sm">
              {formatPrecio(comisionEstimada, moneda)}
            </span>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Observaciones</label>
            <input
              value={notas}
              onChange={(e) => setNotas(e.target.value)}
              placeholder="Ej: Permuta tomada, entrega programada..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-lg border border-slate-300 px-4 py-2 font-semibold"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="rounded-lg bg-red-600 hover:bg-red-700 px-4 py-2 font-bold text-white"
            >
              Confirmar venta
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
