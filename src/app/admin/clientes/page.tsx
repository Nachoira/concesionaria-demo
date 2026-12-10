'use client';

import React, { useMemo, useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { useDemoStore } from '@/context/DemoStoreContext';
import { Cliente } from '@/types';
import { formatFecha } from '@/utils/formatters';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Pagination } from '@/components/ui/Pagination';

export default function AdminClientesPage() {
  const {
    usuarioActual,
    clientesVisiblesAdmin,
    sucursales,
    vehiculos,
    ventas,
    agregarCliente,
    editarCliente,
    eliminarCliente,
  } = useDemoStore();

  const [busqueda, setBusqueda] = useState('');
  const [pagina, setPagina] = useState(1);
  const porPagina = 10;

  const [modalOpen, setModalOpen] = useState(false);
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [nombre, setNombre] = useState('');
  const [dni, setDni] = useState('');
  const [telefono, setTelefono] = useState('');
  const [email, setEmail] = useState('');
  const [ciudad, setCiudad] = useState('Concepción');
  const [sucursalId, setSucursalId] = useState(usuarioActual?.sucursalId || 'suc-concepcion');
  const [vehiculoInteresId, setVehiculoInteresId] = useState('');
  const [notas, setNotas] = useState('');

  const [borrarId, setBorrarId] = useState<string | null>(null);
  const [aviso, setAviso] = useState('');

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    if (!q) return clientesVisiblesAdmin;
    return clientesVisiblesAdmin.filter((c) =>
      `${c.nombre} ${c.dni} ${c.telefono} ${c.email} ${c.ciudad}`.toLowerCase().includes(q)
    );
  }, [clientesVisiblesAdmin, busqueda]);

  const totalPaginas = Math.max(1, Math.ceil(filtrados.length / porPagina));
  const paginados = filtrados.slice((pagina - 1) * porPagina, pagina * porPagina);

  const abrirNuevo = () => {
    setEditandoId(null);
    setNombre('');
    setDni('');
    setTelefono('');
    setEmail('');
    setCiudad('Concepción');
    setSucursalId(usuarioActual?.sucursalId || 'suc-concepcion');
    setVehiculoInteresId(vehiculos[0]?.id || '');
    setNotas('');
    setModalOpen(true);
  };

  const abrirEditar = (c: Cliente) => {
    setEditandoId(c.id);
    setNombre(c.nombre);
    setDni(c.dni);
    setTelefono(c.telefono);
    setEmail(c.email);
    setCiudad(c.ciudad);
    setSucursalId(c.sucursalId);
    setVehiculoInteresId(c.vehiculoInteresId || '');
    setNotas(c.notas);
    setModalOpen(true);
  };

  const guardar = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre.trim() || !telefono.trim()) return;

    if (editandoId) {
      editarCliente(editandoId, {
        nombre,
        dni,
        telefono,
        email,
        ciudad,
        sucursalId,
        vehiculoInteresId: vehiculoInteresId || undefined,
        notas,
      });
      setAviso('Cliente actualizado.');
    } else {
      agregarCliente({
        nombre,
        dni: dni || 'Sin DNI',
        telefono,
        email: email || 'sin-correo@automotoresdemo.com.ar',
        ciudad,
        sucursalId,
        vehiculoInteresId: vehiculoInteresId || undefined,
        notas,
      });
      setAviso('Cliente registrado.');
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold uppercase text-slate-900">
            Clientes
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Ficha de clientes, vehículo de interés, historial de compras y notas
          </p>
        </div>

        <button
          type="button"
          onClick={abrirNuevo}
          className="inline-flex items-center gap-2 rounded-lg bg-red-600 hover:bg-red-700 px-4 py-2.5 text-xs font-bold text-white"
        >
          <Plus className="h-4 w-4" />
          Nuevo cliente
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

      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <input
          type="search"
          value={busqueda}
          onChange={(e) => {
            setBusqueda(e.target.value);
            setPagina(1);
          }}
          placeholder="Buscar por nombre, DNI, teléfono o ciudad..."
          className="w-full sm:max-w-sm rounded-lg border border-slate-300 px-3 py-2 text-xs"
        />
      </div>

      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 uppercase">
                <th className="py-3 px-4">Cliente</th>
                <th className="py-3 px-3">Contacto / Ciudad</th>
                <th className="py-3 px-3">Vehículo de interés</th>
                <th className="py-3 px-3">Compras</th>
                <th className="py-3 px-3">Notas</th>
                <th className="py-3 px-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginados.map((c) => {
                const vehInteres = vehiculos.find((v) => v.id === c.vehiculoInteresId);
                const comprasCliente = ventas.filter((v) => v.clienteId === c.id);
                const suc = sucursales.find((s) => s.id === c.sucursalId);

                return (
                  <tr key={c.id} className="hover:bg-slate-50/70 align-top">
                    <td className="py-3.5 px-4">
                      <p className="font-bold text-slate-900">{c.nombre}</p>
                      <p className="text-[11px] text-slate-500">
                        DNI {c.dni} · Alta {formatFecha(c.fechaAlta)}
                      </p>
                    </td>
                    <td className="py-3.5 px-3">
                      <p className="font-medium text-slate-800">{c.telefono}</p>
                      <p className="text-[11px] text-slate-500">
                        {c.ciudad} · {suc?.nombre.replace('Sucursal ', '')}
                      </p>
                    </td>
                    <td className="py-3.5 px-3 text-slate-700">
                      {vehInteres ? `${vehInteres.marca} ${vehInteres.modelo} (${vehInteres.anio})` : 'A definir'}
                    </td>
                    <td className="py-3.5 px-3">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 font-bold text-slate-800">
                        {comprasCliente.length}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 text-slate-600 max-w-xs">{c.notas || '-'}</td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => abrirEditar(c)}
                          title="Editar cliente"
                          className="rounded-lg border border-slate-200 p-1.5 text-slate-700 hover:bg-slate-100"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setBorrarId(c.id)}
                          title="Eliminar cliente"
                          className="rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <Pagination
          page={pagina}
          totalPages={totalPaginas}
          totalItems={filtrados.length}
          pageSize={porPagina}
          onPageChange={setPagina}
        />
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editandoId ? 'Editar cliente' : 'Nuevo cliente'}>
        <form onSubmit={guardar} className="space-y-3.5 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Nombre y apellido *</label>
              <input
                required
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">DNI</label>
              <input
                value={dni}
                onChange={(e) => setDni(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Teléfono *</label>
              <input
                required
                value={telefono}
                onChange={(e) => setTelefono(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Ciudad</label>
              <input
                value={ciudad}
                onChange={(e) => setCiudad(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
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
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Vehículo de interés</label>
            <select
              value={vehiculoInteresId}
              onChange={(e) => setVehiculoInteresId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="">Sin especificar</option>
              {vehiculos.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.marca} {v.modelo} ({v.anio})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Notas</label>
            <textarea
              rows={2}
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
              Guardar cliente
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(borrarId)}
        onClose={() => setBorrarId(null)}
        onConfirm={() => {
          if (borrarId) {
            eliminarCliente(borrarId);
            setAviso('Cliente eliminado.');
          }
        }}
        title="Eliminar cliente"
        message="¿Seguro que querés eliminar este cliente de la cartera?"
        confirmLabel="Eliminar"
      />
    </div>
  );
}
