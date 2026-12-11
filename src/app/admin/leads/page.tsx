'use client';

import React, { useMemo, useState } from 'react';
import { Plus, ChevronLeft, ChevronRight, Phone, Trash2 } from 'lucide-react';
import { useDemoStore } from '@/context/DemoStoreContext';
import { EtapaLead, OrigenLead } from '@/types';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { PageHeader } from '@/components/ui/PageHeader';
import { SellerPhoto } from '@/components/shared/SellerPhoto';

const ETAPAS: EtapaLead[] = [
  'Nuevo',
  'Contactado',
  'Visita/Test drive',
  'Negociación',
  'Cerrado ganado',
  'Perdido',
];

const ORIGENES: OrigenLead[] = ['Web', 'WhatsApp', 'Instagram', 'Local'];

const COLOR_ETAPA: Record<EtapaLead, string> = {
  Nuevo: '#0EA5E9',
  Contactado: '#6366F1',
  'Visita/Test drive': '#F59E0B',
  Negociación: '#F97316',
  'Cerrado ganado': '#10B981',
  Perdido: '#94A3B8',
};

const COLOR_ORIGEN: Record<OrigenLead, string> = {
  Web: 'bg-sky-50 text-sky-700',
  WhatsApp: 'bg-emerald-50 text-emerald-700',
  Instagram: 'bg-fuchsia-50 text-fuchsia-700',
  Local: 'bg-amber-50 text-amber-700',
};

export default function AdminLeadsPage() {
  const {
    usuarioActual,
    leadsVisiblesAdmin,
    sucursales,
    empleados,
    vehiculos,
    agregarLead,
    moverEtapaLead,
    eliminarLead,
  } = useDemoStore();

  const [origenFiltro, setOrigenFiltro] = useState('');
  const [sucursalFiltro, setSucursalFiltro] = useState('');
  const [arrastradoId, setArrastradoId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [borrarId, setBorrarId] = useState<string | null>(null);
  const [aviso, setAviso] = useState('');

  const [nombre, setNombre] = useState('');
  const [telefono, setTelefono] = useState('');
  const [email, setEmail] = useState('');
  const [origen, setOrigen] = useState<OrigenLead>('WhatsApp');
  const [sucursalId, setSucursalId] = useState(usuarioActual?.sucursalId || 'suc-concepcion');
  const [vehiculoId, setVehiculoId] = useState(vehiculos[0]?.id || '');
  const [notas, setNotas] = useState('');
  const [proximaAccion, setProximaAccion] = useState('');

  const filtrados = useMemo(() => {
    return leadsVisiblesAdmin.filter((l) => {
      if (origenFiltro && l.origen !== origenFiltro) return false;
      if (sucursalFiltro && l.sucursalId !== sucursalFiltro) return false;
      return true;
    });
  }, [leadsVisiblesAdmin, origenFiltro, sucursalFiltro]);

  const crearLead = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre.trim() || !telefono.trim()) return;
    agregarLead({
      nombre,
      telefono,
      email: email || 'lead@automotoresdemo.com.ar',
      origen,
      vehiculoId: vehiculoId || undefined,
      sucursalId,
      vendedorId: usuarioActual?.rol === 'vendedor' ? usuarioActual.id : undefined,
      notas,
      proximaAccion,
    });
    setNombre('');
    setTelefono('');
    setEmail('');
    setNotas('');
    setProximaAccion('');
    setModalOpen(false);
    setAviso('Posible cliente agregado en la columna "Nuevo".');
  };

  const moverRelativo = (leadId: string, etapaActual: EtapaLead, delta: -1 | 1) => {
    const idx = ETAPAS.indexOf(etapaActual);
    const nextIdx = idx + delta;
    if (nextIdx >= 0 && nextIdx < ETAPAS.length) {
      moverEtapaLead(leadId, ETAPAS[nextIdx]);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Seguimiento comercial"
        title="Posibles clientes"
        subtitle="Arrastrá cada tarjeta entre columnas o usá las flechas para avanzar de etapa."
        actions={
          <button type="button" onClick={() => setModalOpen(true)} className="btn btn-primary">
            <Plus className="h-4 w-4" />
            Nuevo lead
          </button>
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

      <div className="card p-4 flex flex-wrap gap-3">
        <select
          value={origenFiltro}
          onChange={(e) => setOrigenFiltro(e.target.value)}
          className="field"
        >
          <option value="">Todos los orígenes</option>
          {ORIGENES.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>

        {usuarioActual?.rol === 'admin' && (
          <select
            value={sucursalFiltro}
            onChange={(e) => setSucursalFiltro(e.target.value)}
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

      {/* Tablero Kanban */}
      <div className="flex gap-4 overflow-x-auto pb-4 items-start -mx-1 px-1">
        {ETAPAS.map((etapa) => {
          const cards = filtrados.filter((l) => l.etapa === etapa);
          return (
            <div
              key={etapa}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (arrastradoId) {
                  moverEtapaLead(arrastradoId, etapa);
                  setArrastradoId(null);
                }
              }}
              className="w-[290px] shrink-0 rounded-2xl border border-slate-200/80 bg-slate-100/70 p-3 min-h-[360px] space-y-3"
            >
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-200">
                <h2 className="inline-flex items-center gap-2 font-display text-base font-bold text-slate-800">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: COLOR_ETAPA[etapa] }} />
                  {etapa}
                </h2>
                <span className="rounded-full bg-white border border-slate-200 px-2 py-0.5 text-[11px] font-bold text-slate-700">
                  {cards.length}
                </span>
              </div>

              <div className="space-y-2.5">
                {cards.length === 0 ? (
                  <p className="text-[11px] text-slate-400 text-center py-8">
                    Sin leads en esta etapa
                  </p>
                ) : (
                  cards.map((lead) => {
                    const veh = vehiculos.find((v) => v.id === lead.vehiculoId);
                    const vend = empleados.find((e) => e.id === lead.vendedorId);
                    const suc = sucursales.find((s) => s.id === lead.sucursalId);

                    return (
                      <div
                        key={lead.id}
                        draggable
                        onDragStart={() => setArrastradoId(lead.id)}
                        className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-2 shadow-sm hover:shadow-md transition-shadow cursor-grab active:cursor-grabbing"
                      >
                        <div className="flex items-start justify-between gap-1.5">
                          <p className="font-bold text-xs text-slate-900 leading-snug">{lead.nombre}</p>
                          <span className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold shrink-0 ${COLOR_ORIGEN[lead.origen]}`}>
                            {lead.origen}
                          </span>
                        </div>

                        <p className="flex items-center gap-1 text-[11px] text-slate-600">
                          <Phone className="h-3 w-3 text-slate-400 shrink-0" />
                          {lead.telefono}
                        </p>

                        {veh && (
                          <p className="text-[11px] font-semibold text-red-700 bg-red-50 rounded px-2 py-1 truncate">
                            {veh.marca} {veh.modelo} ({veh.anio})
                          </p>
                        )}

                        <p className="text-[11px] text-slate-600 line-clamp-2">{lead.notas}</p>

                        {lead.proximaAccion && (
                          <p className="text-[10px] font-medium text-slate-500 border-t border-slate-100 pt-1.5">
                            Próx.: {lead.proximaAccion}
                          </p>
                        )}

                        <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1">
                          <span className="inline-flex items-center gap-1.5 truncate">
                            {vend && (
                              <span className="h-5 w-5 overflow-hidden rounded-full shrink-0">
                                <SellerPhoto empleado={vend} variante="avatar" />
                              </span>
                            )}
                            {vend?.nombre.split(' ')[0] || 'Vendedor'}
                          </span>
                          <span>{suc?.nombre.replace('Sucursal ', '')}</span>
                        </div>

                        <div className="flex items-center justify-between pt-1.5 border-t border-slate-100">
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              disabled={ETAPAS.indexOf(etapa) === 0}
                              onClick={() => moverRelativo(lead.id, etapa, -1)}
                              aria-label="Etapa anterior"
                              className="rounded-md border border-slate-200 p-1 text-slate-600 hover:bg-slate-100 disabled:opacity-30"
                            >
                              <ChevronLeft className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              disabled={ETAPAS.indexOf(etapa) === ETAPAS.length - 1}
                              onClick={() => moverRelativo(lead.id, etapa, 1)}
                              aria-label="Etapa siguiente"
                              className="rounded-md border border-slate-200 p-1 text-slate-600 hover:bg-slate-100 disabled:opacity-30"
                            >
                              <ChevronRight className="h-3 w-3" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => setBorrarId(lead.id)}
                            aria-label="Eliminar lead"
                            className="rounded p-1 text-slate-400 hover:text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Nuevo posible cliente (lead)">
        <form onSubmit={crearLead} className="space-y-3.5 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="label">Nombre *</label>
              <input
                required
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                className="w-full field"
              />
            </div>
            <div>
              <label className="label">Teléfono *</label>
              <input
                required
                value={telefono}
                onChange={(e) => setTelefono(e.target.value)}
                className="w-full field"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="label">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full field"
              />
            </div>
            <div>
              <label className="label">Origen</label>
              <select
                value={origen}
                onChange={(e) => setOrigen(e.target.value as OrigenLead)}
                className="w-full field"
              >
                {ORIGENES.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Sucursal</label>
              <select
                value={sucursalId}
                onChange={(e) => setSucursalId(e.target.value)}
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

          <div>
            <label className="label">Vehículo de interés</label>
            <select
              value={vehiculoId}
              onChange={(e) => setVehiculoId(e.target.value)}
              className="w-full field"
            >
              <option value="">Sin vehículo específico</option>
              {vehiculos.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.marca} {v.modelo} ({v.anio})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="label">Próxima acción</label>
            <input
              value={proximaAccion}
              onChange={(e) => setProximaAccion(e.target.value)}
              placeholder="Ej: Llamar mañana para coordinar test drive"
              className="w-full field"
            />
          </div>

          <div>
            <label className="label">Notas</label>
            <textarea
              rows={2}
              value={notas}
              onChange={(e) => setNotas(e.target.value)}
              className="w-full field"
            />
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
              Guardar lead
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(borrarId)}
        onClose={() => setBorrarId(null)}
        onConfirm={() => {
          if (borrarId) {
            eliminarLead(borrarId);
            setAviso('Lead eliminado.');
          }
        }}
        title="Eliminar lead"
        message="¿Seguro que querés eliminar este posible cliente?"
        confirmLabel="Eliminar"
      />
    </div>
  );
}
