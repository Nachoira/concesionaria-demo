'use client';

import React, { useMemo, useState } from 'react';
import { Plus, Calendar, Clock, Trash2 } from 'lucide-react';
import { useDemoStore } from '@/context/DemoStoreContext';
import { TipoCita, EstadoCita } from '@/types';
import { formatFecha } from '@/utils/formatters';
import { Modal } from '@/components/ui/Modal';

const TIPOS_CITA: TipoCita[] = ['Test drive', 'Visita salón', 'Tasación usado'];

export default function AdminAgendaPage() {
  const {
    usuarioActual,
    agendaVisibleAdmin,
    sucursales,
    vehiculos,
    empleados,
    agregarCita,
    actualizarEstadoCita,
    eliminarCita,
  } = useDemoStore();

  const [sucursalFiltro, setSucursalFiltro] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const [fecha, setFecha] = useState('2026-12-12');
  const [hora, setHora] = useState('11:00');
  const [tipo, setTipo] = useState<TipoCita>('Test drive');
  const [clienteNombre, setClienteNombre] = useState('');
  const [telefono, setTelefono] = useState('');
  const [vehiculoId, setVehiculoId] = useState(vehiculos[0]?.id || '');
  const [sucursalId, setSucursalId] = useState(usuarioActual?.sucursalId || 'suc-concepcion');
  const [notas, setNotas] = useState('');

  const citasFiltradas = useMemo(() => {
    return agendaVisibleAdmin
      .filter((c) => (!sucursalFiltro ? true : c.sucursalId === sucursalFiltro))
      .sort((a, b) => `${a.fecha} ${a.hora}`.localeCompare(`${b.fecha} ${b.hora}`));
  }, [agendaVisibleAdmin, sucursalFiltro]);

  const handleCrearCita = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clienteNombre.trim() || !telefono.trim()) return;

    agregarCita({
      fecha,
      hora,
      tipo,
      clienteNombre,
      telefono,
      vehiculoId: vehiculoId || undefined,
      sucursalId,
      vendedorId: usuarioActual?.id || 'emp-4',
      estado: 'Pendiente',
      notas,
    });

    setClienteNombre('');
    setTelefono('');
    setNotas('');
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold uppercase text-slate-900">
            Agenda de visitas y test drives
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Turnos coordinados por sucursal para pruebas de manejo, visitas y tasaciones
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 rounded-lg bg-red-600 hover:bg-red-700 px-4 py-2.5 text-xs font-bold text-white"
        >
          <Plus className="h-4 w-4" />
          Agendar turno
        </button>
      </div>

      {usuarioActual?.rol === 'admin' && (
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <select
            value={sucursalFiltro}
            onChange={(e) => setSucursalFiltro(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
          >
            <option value="">Todas las sucursales</option>
            {sucursales.map((s) => (
              <option key={s.id} value={s.id}>
                {s.nombre}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {citasFiltradas.map((cita) => {
          const suc = sucursales.find((s) => s.id === cita.sucursalId);
          const veh = vehiculos.find((v) => v.id === cita.vehiculoId);
          const vend = empleados.find((e) => e.id === cita.vendedorId);

          return (
            <div key={cita.id} className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-red-50 border border-red-200 px-2 py-0.5 text-[11px] font-bold text-red-700">
                    {cita.tipo}
                  </span>
                  <span className="text-xs font-semibold text-slate-500">
                    {suc?.nombre.replace('Sucursal ', '')}
                  </span>
                </div>

                <h2 className="font-display text-lg font-bold text-slate-900">{cita.clienteNombre}</h2>
                <p className="text-xs text-slate-600">{cita.telefono}</p>

                <div className="flex items-center gap-4 text-xs text-slate-700 pt-1">
                  <span className="inline-flex items-center gap-1 font-semibold">
                    <Calendar className="h-3.5 w-3.5 text-red-600" />
                    {formatFecha(cita.fecha)}
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold">
                    <Clock className="h-3.5 w-3.5 text-slate-400" />
                    {cita.hora} hs
                  </span>
                </div>

                {veh && (
                  <p className="text-xs font-semibold text-slate-800 bg-slate-50 rounded-lg px-2.5 py-1.5 border border-slate-200/70">
                    Unidad: {veh.marca} {veh.modelo} ({veh.anio})
                  </p>
                )}

                {cita.notas && <p className="text-xs text-slate-500">{cita.notas}</p>}
                <p className="text-[11px] text-slate-400">Asesor: {vend?.nombre || '-'}</p>
              </div>

              <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100">
                <select
                  aria-label={`Estado de cita de ${cita.clienteNombre}`}
                  value={cita.estado}
                  onChange={(e) => actualizarEstadoCita(cita.id, e.target.value as EstadoCita)}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold"
                >
                  <option value="Pendiente">Pendiente</option>
                  <option value="Realizada">Realizada</option>
                  <option value="Cancelada">Cancelada</option>
                </select>

                <button
                  type="button"
                  onClick={() => eliminarCita(cita.id)}
                  aria-label="Eliminar turno"
                  className="rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Nuevo turno en agenda">
        <form onSubmit={handleCrearCita} className="space-y-3.5 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Tipo</label>
              <select
                value={tipo}
                onChange={(e) => setTipo(e.target.value as TipoCita)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                {TIPOS_CITA.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Fecha</label>
              <input
                type="date"
                value={fecha}
                onChange={(e) => setFecha(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Hora</label>
              <input
                type="time"
                value={hora}
                onChange={(e) => setHora(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Cliente *</label>
              <input
                required
                value={clienteNombre}
                onChange={(e) => setClienteNombre(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Teléfono *</label>
              <input
                required
                value={telefono}
                onChange={(e) => setTelefono(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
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
              <label className="block font-semibold text-slate-700 mb-1">Vehículo</label>
              <select
                value={vehiculoId}
                onChange={(e) => setVehiculoId(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                {vehiculos.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.marca} {v.modelo} ({v.anio})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Notas</label>
            <input
              value={notas}
              onChange={(e) => setNotas(e.target.value)}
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
              Guardar turno
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
