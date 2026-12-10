'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  MessageCircle,
  MapPin,
  Gauge,
  Fuel,
  Settings2,
  Calendar,
  Palette,
  CheckCircle2,
  Send,
} from 'lucide-react';
import { useDemoStore } from '@/context/DemoStoreContext';
import { CarPlaceholder } from '@/components/shared/CarPlaceholder';
import { formatPrecio, formatKm, buildWhatsAppUrl } from '@/utils/formatters';

export default function VehiculoDetallePage() {
  const params = useParams<{ id: string }>();
  const { vehiculos, sucursales, agregarLead } = useDemoStore();

  const [vistaActiva, setVistaActiva] = useState<'lateral' | 'frontal' | 'trasera'>('lateral');
  const [nombre, setNombre] = useState('');
  const [telefono, setTelefono] = useState('');
  const [email, setEmail] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [enviado, setEnviado] = useState(false);

  const vehiculo = vehiculos.find((v) => v.id === params.id);

  if (!vehiculo) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-slate-900">Vehículo no encontrado</h1>
        <p className="text-sm text-slate-500">
          Es posible que la unidad haya sido retirada o que el enlace no exista.
        </p>
        <Link
          href="/#catalogo"
          className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Volver al catálogo
        </Link>
      </div>
    );
  }

  const sucursal = sucursales.find((s) => s.id === vehiculo.sucursalId) || sucursales[0];
  const precioFormateado = formatPrecio(vehiculo.precio, vehiculo.moneda);
  const textoWa = `Hola ${sucursal?.nombre ?? 'Automotores Demo'}, me interesa el ${vehiculo.marca} ${vehiculo.modelo} ${vehiculo.version} (${vehiculo.anio}) publicado a ${precioFormateado}.`;
  const waHref = buildWhatsAppUrl(sucursal?.whatsapp || '', textoWa);

  const handleConsultaSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre.trim() || !telefono.trim()) return;

    agregarLead({
      nombre,
      telefono,
      email: email || 'consulta-web@automotoresdemo.com.ar',
      origen: 'Web',
      vehiculoId: vehiculo.id,
      sucursalId: vehiculo.sucursalId,
      notas: mensaje.trim() || `Consulta desde ficha web por ${vehiculo.marca} ${vehiculo.modelo} (${vehiculo.anio}).`,
      proximaAccion: `Contactar por ${vehiculo.marca} ${vehiculo.modelo}`,
    });

    setEnviado(true);
    setNombre('');
    setTelefono('');
    setEmail('');
    setMensaje('');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-6">
        <Link
          href="/#catalogo"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Volver al catálogo
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Galería y ficha */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
            {/* Para fotos reales: reemplazar por <img src={vehiculo.fotos[0]} ... /> */}
            <CarPlaceholder
              tipo={vehiculo.tipo}
              colorHex={vehiculo.colorHex}
              marca={vehiculo.marca}
              modelo={vehiculo.modelo}
              vista={vistaActiva}
              className="h-64 sm:h-80 w-full"
            />
            <div className="flex items-center justify-between gap-2 px-4 py-3 border-t border-slate-100 bg-slate-50">
              <span className="text-xs font-medium text-slate-500">
                Vista ilustrativa del modelo · Reemplazable por fotos reales
              </span>
              <div className="flex items-center gap-1.5">
                {(['lateral', 'frontal', 'trasera'] as const).map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setVistaActiva(v)}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold capitalize transition-colors ${
                      vistaActiva === v
                        ? 'bg-slate-900 text-white'
                        : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Ficha técnica */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="rounded-md bg-red-600 px-2.5 py-0.5 text-xs font-bold uppercase text-white">
                  {vehiculo.condicion}
                </span>
                <span className="rounded-md bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                  {vehiculo.tipo}
                </span>
                <span className="rounded-md bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700 capitalize">
                  Estado: {vehiculo.estado}
                </span>
              </div>
              <h1 className="font-display text-3xl sm:text-4xl font-extrabold uppercase text-slate-950">
                {vehiculo.marca} {vehiculo.modelo}
              </h1>
              <p className="text-sm text-slate-600 mt-0.5">{vehiculo.version}</p>
            </div>

            <p className="text-sm text-slate-700 leading-relaxed border-y border-slate-100 py-4">
              {vehiculo.descripcion}
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
              <div className="rounded-lg bg-slate-50 border border-slate-200/70 p-3">
                <span className="flex items-center gap-1.5 text-slate-400 font-semibold uppercase">
                  <Calendar className="h-3.5 w-3.5 text-red-600" /> Año
                </span>
                <span className="block text-sm font-bold text-slate-900 mt-1">{vehiculo.anio}</span>
              </div>

              <div className="rounded-lg bg-slate-50 border border-slate-200/70 p-3">
                <span className="flex items-center gap-1.5 text-slate-400 font-semibold uppercase">
                  <Gauge className="h-3.5 w-3.5 text-red-600" /> Kilometraje
                </span>
                <span className="block text-sm font-bold text-slate-900 mt-1">
                  {formatKm(vehiculo.kilometraje)}
                </span>
              </div>

              <div className="rounded-lg bg-slate-50 border border-slate-200/70 p-3">
                <span className="flex items-center gap-1.5 text-slate-400 font-semibold uppercase">
                  <Fuel className="h-3.5 w-3.5 text-red-600" /> Combustible
                </span>
                <span className="block text-sm font-bold text-slate-900 mt-1">{vehiculo.combustible}</span>
              </div>

              <div className="rounded-lg bg-slate-50 border border-slate-200/70 p-3">
                <span className="flex items-center gap-1.5 text-slate-400 font-semibold uppercase">
                  <Settings2 className="h-3.5 w-3.5 text-red-600" /> Transmisión
                </span>
                <span className="block text-sm font-bold text-slate-900 mt-1">{vehiculo.transmision}</span>
              </div>

              <div className="rounded-lg bg-slate-50 border border-slate-200/70 p-3">
                <span className="flex items-center gap-1.5 text-slate-400 font-semibold uppercase">
                  <Palette className="h-3.5 w-3.5 text-red-600" /> Color
                </span>
                <span className="block text-sm font-bold text-slate-900 mt-1">{vehiculo.color}</span>
              </div>

              <div className="rounded-lg bg-slate-50 border border-slate-200/70 p-3">
                <span className="flex items-center gap-1.5 text-slate-400 font-semibold uppercase">
                  <MapPin className="h-3.5 w-3.5 text-red-600" /> Sucursal
                </span>
                <span className="block text-sm font-bold text-slate-900 mt-1">
                  {sucursal?.nombre.replace('Sucursal ', '')}
                </span>
              </div>
            </div>

            {vehiculo.equipamiento.length > 0 && (
              <div>
                <h2 className="font-display text-base font-bold uppercase text-slate-900 mb-2.5">
                  Equipamiento destacado
                </h2>
                <div className="flex flex-wrap gap-2">
                  {vehiculo.equipamiento.map((item) => (
                    <span
                      key={item}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Precio, WhatsApp y Formulario de Lead */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Precio publicado
              </span>
              <p className="font-display text-3xl sm:text-4xl font-extrabold text-slate-950">
                {precioFormateado}
              </p>
            </div>

            {sucursal && (
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-xs space-y-1">
                <p className="font-bold text-slate-900">{sucursal.nombre}</p>
                <p className="text-slate-600">
                  {sucursal.direccion} · {sucursal.ciudad}
                </p>
                <p className="text-slate-500">{sucursal.horarios}</p>
              </div>
            )}

            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-4 py-3.5 text-sm font-bold text-white transition-colors"
            >
              <MessageCircle className="h-5 w-5" />
              Consultar por WhatsApp
            </a>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="font-display text-xl font-bold uppercase text-slate-900 mb-1">
              Dejá tu consulta
            </h2>
            <p className="text-xs text-slate-500 mb-4">
              Se registra automáticamente como posible cliente (lead) en el sistema de gestión.
            </p>

            {enviado ? (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 space-y-2.5 text-center">
                <p className="text-sm font-bold text-emerald-900">
                  ¡Consulta enviada! Ya figura en Leads como &ldquo;Nuevo&rdquo;.
                </p>
                <p className="text-xs text-emerald-700">
                  Un asesor de {sucursal?.nombre} se pondrá en contacto a la brevedad.
                </p>
                <button
                  type="button"
                  onClick={() => setEnviado(false)}
                  className="rounded-lg bg-emerald-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
                >
                  Enviar otra consulta
                </button>
              </div>
            ) : (
              <form onSubmit={handleConsultaSubmit} className="space-y-3.5">
                <div>
                  <label htmlFor="c-nombre" className="block text-xs font-semibold text-slate-700 mb-1">
                    Nombre y apellido *
                  </label>
                  <input
                    id="c-nombre"
                    required
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    placeholder="Ej: Martín Giménez"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="c-tel" className="block text-xs font-semibold text-slate-700 mb-1">
                      Teléfono *
                    </label>
                    <input
                      id="c-tel"
                      required
                      value={telefono}
                      onChange={(e) => setTelefono(e.target.value)}
                      placeholder="3865-400123"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="c-email" className="block text-xs font-semibold text-slate-700 mb-1">
                      Email
                    </label>
                    <input
                      id="c-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="martin@correo.com"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="c-msg" className="block text-xs font-semibold text-slate-700 mb-1">
                    Mensaje o consulta (financiación, permuta, test drive)
                  </label>
                  <textarea
                    id="c-msg"
                    rows={3}
                    value={mensaje}
                    onChange={(e) => setMensaje(e.target.value)}
                    placeholder="¿Toman usado? ¿Qué opciones de financiación tienen?"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 hover:bg-red-700 px-4 py-3 text-sm font-bold text-white transition-colors"
                >
                  <Send className="h-4 w-4" />
                  Enviar consulta
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
