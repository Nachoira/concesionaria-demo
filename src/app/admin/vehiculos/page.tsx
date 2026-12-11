'use client';

import React, { useMemo, useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  ArrowRightLeft,
  Eye,
  EyeOff,
} from 'lucide-react';
import { useDemoStore } from '@/context/DemoStoreContext';
import {
  Vehiculo,
  TipoVehiculo,
  CondicionVehiculo,
  Moneda,
  Combustible,
  Transmision,
  EstadoVehiculo,
} from '@/types';
import { formatPrecio, formatKm } from '@/utils/formatters';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Pagination } from '@/components/ui/Pagination';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { CarPlaceholder } from '@/components/shared/CarPlaceholder';

const TIPOS: TipoVehiculo[] = ['SUV', 'Sedán', 'Hatchback', 'Pick-up', 'Utilitario'];
const ESTADOS: EstadoVehiculo[] = ['disponible', 'reservado', 'vendido'];

const FORM_INICIAL: Omit<Vehiculo, 'id'> = {
  marca: 'Toyota',
  modelo: 'Corolla Cross',
  version: 'XEI 2.0 CVT',
  anio: 2026,
  tipo: 'SUV',
  condicion: 'Nuevo',
  precio: 36500000,
  moneda: 'ARS',
  kilometraje: 0,
  combustible: 'Nafta',
  transmision: 'Automática',
  color: 'Plata Metálico',
  colorHex: '#CBD5E1',
  sucursalId: 'suc-concepcion',
  estado: 'disponible',
  publicado: true,
  destacado: false,
  descripcion: 'Unidad ingresada al inventario con entrega inmediata.',
  equipamiento: ['Climatizador', 'Cámara retroceso', 'Control crucero'],
  fechaIngreso: new Date().toISOString().slice(0, 10),
};

export default function AdminVehiculosPage() {
  const {
    usuarioActual,
    sucursales,
    vehiculosVisiblesAdmin,
    agregarVehiculo,
    editarVehiculo,
    eliminarVehiculo,
    cambiarEstadoVehiculo,
    transferirVehiculo,
  } = useDemoStore();

  const [busqueda, setBusqueda] = useState('');
  const [estadoFiltro, setEstadoFiltro] = useState<string>('');
  const [sucursalFiltro, setSucursalFiltro] = useState<string>('');
  const [pagina, setPagina] = useState(1);
  const porPagina = 10;

  const [modalOpen, setModalOpen] = useState(false);
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<Vehiculo, 'id'>>(FORM_INICIAL);

  const [transferVehiculoId, setTransferVehiculoId] = useState<string | null>(null);
  const [nuevaSucursalId, setNuevaSucursalId] = useState<string>('suc-concepcion');

  const [borrarId, setBorrarId] = useState<string | null>(null);
  const [aviso, setAviso] = useState('');

  const puedeEditar = usuarioActual?.rol === 'admin' || usuarioActual?.rol === 'gerente';

  const listaFiltrada = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return vehiculosVisiblesAdmin.filter((v) => {
      if (estadoFiltro && v.estado !== estadoFiltro) return false;
      if (sucursalFiltro && v.sucursalId !== sucursalFiltro) return false;
      if (q) {
        const texto = `${v.marca} ${v.modelo} ${v.version} ${v.anio} ${v.color}`.toLowerCase();
        if (!texto.includes(q)) return false;
      }
      return true;
    });
  }, [vehiculosVisiblesAdmin, busqueda, estadoFiltro, sucursalFiltro]);

  const totalPaginas = Math.max(1, Math.ceil(listaFiltrada.length / porPagina));
  const paginados = listaFiltrada.slice((pagina - 1) * porPagina, pagina * porPagina);

  const abrirNuevo = () => {
    setEditandoId(null);
    setForm({
      ...FORM_INICIAL,
      sucursalId: usuarioActual?.sucursalId || sucursales[0]?.id || 'suc-concepcion',
    });
    setModalOpen(true);
  };

  const abrirEditar = (v: Vehiculo) => {
    const { id: _ignored, ...rest } = v;
    void _ignored;
    setEditandoId(v.id);
    setForm(rest);
    setModalOpen(true);
  };

  const guardarVehiculo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.marca.trim() || !form.modelo.trim()) return;

    if (editandoId) {
      editarVehiculo(editandoId, form);
      setAviso('Vehículo actualizado correctamente.');
    } else {
      agregarVehiculo(form);
      setAviso('Vehículo agregado al inventario.');
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Inventario"
        title="Vehículos y stock"
        subtitle="Cargá unidades, cambiá su estado, trasladalas entre sucursales y elegí cuáles se muestran en tu sitio web."
        actions={
          puedeEditar ? (
            <button type="button" onClick={abrirNuevo} className="btn btn-primary">
              <Plus className="h-4 w-4" />
              Nuevo vehículo
            </button>
          ) : undefined
        }
      />

      {aviso && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm font-semibold text-emerald-800 flex items-center justify-between fade-in">
          <span>{aviso}</span>
          <button type="button" onClick={() => setAviso('')} className="underline">
            Cerrar
          </button>
        </div>
      )}

      {/* Filtros */}
      <div className="card p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 !rounded-2xl">
        <input
          type="search"
          value={busqueda}
          onChange={(e) => {
            setBusqueda(e.target.value);
            setPagina(1);
          }}
          placeholder="Buscar por marca, modelo, año..."
          className="field"
        />

        <select
          value={estadoFiltro}
          onChange={(e) => {
            setEstadoFiltro(e.target.value);
            setPagina(1);
          }}
          className="field"
        >
          <option value="">Todos los estados</option>
          {ESTADOS.map((st) => (
            <option key={st} value={st} className="capitalize">
              {st}
            </option>
          ))}
        </select>

        {usuarioActual?.rol === 'admin' && (
          <select
            value={sucursalFiltro}
            onChange={(e) => {
              setSucursalFiltro(e.target.value);
              setPagina(1);
            }}
            className="field"
          >
            <option value="">Todas las sucursales</option>
            {sucursales.map((s) => (
              <option key={s.id} value={s.id}>
                {s.nombre}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Tabla */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="table-pro">
            <thead>
              <tr>
                <th className="py-3 px-4">Vehículo</th>
                <th className="py-3 px-3">Condición / KM</th>
                <th className="py-3 px-3">Sucursal</th>
                <th className="py-3 px-3">Precio</th>
                <th className="py-3 px-3">Estado</th>
                <th className="py-3 px-3">Landing</th>
                {puedeEditar && <th className="py-3 px-4 text-right">Acciones</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginados.map((v) => {
                const suc = sucursales.find((s) => s.id === v.sucursalId);
                return (
                  <tr key={v.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3.5">
                        <div className="h-14 w-24 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                          <CarPlaceholder
                            tipo={v.tipo}
                            colorHex={v.colorHex}
                            marca={v.marca}
                            modelo={v.modelo}
                            vista="lateral"
                            className="h-full w-full"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-slate-900">
                            {v.marca} {v.modelo}
                          </p>
                          <p className="text-xs text-slate-500">
                            {v.version} · {v.anio} · {v.tipo}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <StatusBadge valor={v.condicion} etiqueta={v.condicion === 'Nuevo' ? '0 KM' : 'Usado'} />
                      {v.condicion !== 'Nuevo' && (
                        <span className="block text-[11px] text-slate-500 mt-1">{formatKm(v.kilometraje)}</span>
                      )}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap text-slate-700">
                      {suc?.nombre.replace('Sucursal ', '') || '-'}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap font-bold text-slate-950">
                      {formatPrecio(v.precio, v.moneda)}
                    </td>
                    <td className="py-3 px-3">
                      {puedeEditar ? (
                        <select
                          aria-label={`Estado de ${v.marca} ${v.modelo}`}
                          value={v.estado}
                          onChange={(e) => {
                            cambiarEstadoVehiculo(v.id, e.target.value as EstadoVehiculo);
                            setAviso('Estado de unidad actualizado.');
                          }}
                          className="field !rounded-lg !px-2.5 !py-1.5 !text-xs font-semibold capitalize"
                        >
                          {ESTADOS.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <StatusBadge valor={v.estado} />
                      )}
                    </td>
                    <td className="py-3 px-3">
                      {puedeEditar ? (
                        <button
                          type="button"
                          onClick={() => {
                            editarVehiculo(v.id, { publicado: !v.publicado });
                            setAviso('Visibilidad en landing actualizada.');
                          }}
                          className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold ${
                            v.publicado
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-slate-100 text-slate-500 border border-slate-200'
                          }`}
                        >
                          {v.publicado ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                          {v.publicado ? 'Publicado' : 'Oculto'}
                        </button>
                      ) : (
                        <span>{v.publicado ? 'Publicado' : 'Oculto'}</span>
                      )}
                    </td>
                    {puedeEditar && (
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => abrirEditar(v)}
                            title="Editar"
                            className="icon-btn"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          {usuarioActual?.rol === 'admin' && (
                            <button
                              type="button"
                              onClick={() => {
                                setTransferVehiculoId(v.id);
                                setNuevaSucursalId(v.sucursalId);
                              }}
                              title="Transferir entre sucursales"
                              className="icon-btn"
                            >
                              <ArrowRightLeft className="h-3.5 w-3.5" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setBorrarId(v.id)}
                            title="Eliminar"
                            className="icon-btn !border-red-200 !text-red-600 hover:!bg-red-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <Pagination
          page={pagina}
          totalPages={totalPaginas}
          totalItems={listaFiltrada.length}
          pageSize={porPagina}
          onPageChange={setPagina}
        />
      </div>

      {/* Modal Alta / Edición */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editandoId ? 'Editar vehículo' : 'Cargar nuevo vehículo'}
      >
        <form onSubmit={guardarVehiculo} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="label">Marca *</label>
              <input
                required
                value={form.marca}
                onChange={(e) => setForm({ ...form, marca: e.target.value })}
                className="w-full field"
              />
            </div>
            <div>
              <label className="label">Modelo *</label>
              <input
                required
                value={form.modelo}
                onChange={(e) => setForm({ ...form, modelo: e.target.value })}
                className="w-full field"
              />
            </div>
            <div>
              <label className="label">Año</label>
              <input
                type="number"
                value={form.anio}
                onChange={(e) => setForm({ ...form, anio: Number(e.target.value) })}
                className="w-full field"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="label">Versión</label>
              <input
                value={form.version}
                onChange={(e) => setForm({ ...form, version: e.target.value })}
                className="w-full field"
              />
            </div>
            <div>
              <label className="label">Tipo</label>
              <select
                value={form.tipo}
                onChange={(e) => setForm({ ...form, tipo: e.target.value as TipoVehiculo })}
                className="w-full field"
              >
                {TIPOS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <label className="label">Condición</label>
              <select
                value={form.condicion}
                onChange={(e) => setForm({ ...form, condicion: e.target.value as CondicionVehiculo })}
                className="w-full field"
              >
                <option value="Nuevo">Nuevo</option>
                <option value="Usado">Usado</option>
              </select>
            </div>
            <div>
              <label className="label">Moneda</label>
              <select
                value={form.moneda}
                onChange={(e) => setForm({ ...form, moneda: e.target.value as Moneda })}
                className="w-full field"
              >
                <option value="ARS">ARS ($)</option>
                <option value="USD">USD</option>
              </select>
            </div>
            <div>
              <label className="label">Precio</label>
              <input
                type="number"
                min={0}
                value={form.precio}
                onChange={(e) => setForm({ ...form, precio: Number(e.target.value) })}
                className="w-full field"
              />
            </div>
            <div>
              <label className="label">Kilometraje</label>
              <input
                type="number"
                min={0}
                value={form.kilometraje}
                onChange={(e) => setForm({ ...form, kilometraje: Number(e.target.value) })}
                className="w-full field"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="label">Combustible</label>
              <select
                value={form.combustible}
                onChange={(e) => setForm({ ...form, combustible: e.target.value as Combustible })}
                className="w-full field"
              >
                <option value="Nafta">Nafta</option>
                <option value="Diésel">Diésel</option>
                <option value="Híbrido">Híbrido</option>
                <option value="GNC">GNC</option>
              </select>
            </div>
            <div>
              <label className="label">Transmisión</label>
              <select
                value={form.transmision}
                onChange={(e) => setForm({ ...form, transmision: e.target.value as Transmision })}
                className="w-full field"
              >
                <option value="Manual">Manual</option>
                <option value="Automática">Automática</option>
              </select>
            </div>
            <div>
              <label className="label">Sucursal</label>
              <select
                disabled={usuarioActual?.rol !== 'admin'}
                value={form.sucursalId}
                onChange={(e) => setForm({ ...form, sucursalId: e.target.value })}
                className="w-full field"
              >
                {sucursales.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nombre}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center gap-4 pt-1">
            <label className="inline-flex items-center gap-2 font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={form.publicado}
                onChange={(e) => setForm({ ...form, publicado: e.target.checked })}
              />
              Publicar en landing pública
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="btn btn-secondary"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="btn btn-primary"
            >
              Guardar vehículo
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal Transferencia */}
      <Modal
        open={Boolean(transferVehiculoId)}
        onClose={() => setTransferVehiculoId(null)}
        title="Transferir vehículo entre sucursales"
        maxWidthClass="max-w-md"
      >
        <div className="space-y-4 text-xs">
          <p className="text-slate-600">
            Seleccioná la sucursal de destino para trasladar esta unidad en el inventario.
          </p>
          <select
            value={nuevaSucursalId}
            onChange={(e) => setNuevaSucursalId(e.target.value)}
            className="w-full field"
          >
            {sucursales.map((s) => (
              <option key={s.id} value={s.id}>
                {s.nombre}
              </option>
            ))}
          </select>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setTransferVehiculoId(null)}
              className="btn btn-secondary"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={() => {
                if (transferVehiculoId) {
                  transferirVehiculo(transferVehiculoId, nuevaSucursalId);
                  setAviso('Vehículo transferido de sucursal.');
                }
                setTransferVehiculoId(null);
              }}
              className="btn btn-dark"
            >
              Confirmar transferencia
            </button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(borrarId)}
        onClose={() => setBorrarId(null)}
        onConfirm={() => {
          if (borrarId) {
            eliminarVehiculo(borrarId);
            setAviso('Vehículo eliminado del inventario.');
          }
        }}
        title="Eliminar vehículo"
        message="¿Seguro que querés dar de baja este vehículo del inventario?"
        confirmLabel="Eliminar"
      />
    </div>
  );
}
