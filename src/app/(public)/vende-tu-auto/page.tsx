'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  CheckCircle2,
  Send,
  BadgeDollarSign,
  ShieldCheck,
  RefreshCw,
  FileCheck2,
} from 'lucide-react';
import { useDemoStore } from '@/context/DemoStoreContext';

export default function VendeTuAutoPage() {
  const { sucursales, agregarLead } = useDemoStore();

  const [usadoNombre, setUsadoNombre] = useState('');
  const [usadoTelefono, setUsadoTelefono] = useState('');
  const [usadoEmail, setUsadoEmail] = useState('');
  const [usadoAuto, setUsadoAuto] = useState('');
  const [usadoKm, setUsadoKm] = useState('');
  const [usadoSucursal, setUsadoSucursal] = useState(sucursales[0]?.id || 'suc-concepcion');
  const [usadoEnviado, setUsadoEnviado] = useState(false);

  const handleEnviarUsado = (e: React.FormEvent) => {
    e.preventDefault();
    if (!usadoNombre.trim() || !usadoTelefono.trim() || !usadoAuto.trim()) return;

    agregarLead({
      nombre: usadoNombre,
      telefono: usadoTelefono,
      email: usadoEmail || 'sin-correo@automotoresdemo.com.ar',
      origen: 'Web',
      sucursalId: usadoSucursal,
      notas: `Solicitud de tasación / permuta de usado: ${usadoAuto} (${usadoKm ? `${usadoKm} km` : 'km a confirmar'}).`,
      proximaAccion: 'Cotizar usado y ofrecer opciones de toma/permuta',
    });

    setUsadoEnviado(true);
    setUsadoNombre('');
    setUsadoTelefono('');
    setUsadoEmail('');
    setUsadoAuto('');
    setUsadoKm('');
  };

  return (
    <div className="bg-[#F8FAFC] min-h-screen">
      <div className="bg-slate-950 text-white border-b border-slate-800">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Volver a la presentación
          </Link>
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-600/20 border border-red-500/30 text-red-400">
              <BadgeDollarSign className="h-5 w-5" />
            </span>
            <div>
              <h1 className="font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight">
                Tomamos tu Usado · Llave contra Llave
              </h1>
              <p className="text-xs sm:text-sm text-slate-400">
                Tasación profesional en el día para compra directa o entrega en parte de pago
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
        <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden grid grid-cols-1 lg:grid-cols-12 shadow-sm">
          <div className="lg:col-span-6 bg-slate-900 text-white p-8 sm:p-10 flex flex-col justify-between space-y-8">
            <div className="space-y-4">
              <span className="inline-block rounded-md bg-red-600 px-3 py-1 text-[11px] font-bold uppercase tracking-wider">
                Operación segura y rápida
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold uppercase leading-tight">
                Subite a tu próximo vehículo sin quedarte a pie
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                Evaluamos tu vehículo en cualquiera de nuestras sucursales y aplicamos el valor como anticipo para un 0KM o usado seleccionado.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-800">
              <div className="space-y-1.5">
                <RefreshCw className="h-5 w-5 text-red-500" />
                <p className="text-xs font-bold text-white">Llave contra llave</p>
                <p className="text-[11px] text-slate-400">Entregás tu auto el mismo día que retirás el nuevo.</p>
              </div>
              <div className="space-y-1.5">
                <FileCheck2 className="h-5 w-5 text-red-500" />
                <p className="text-xs font-bold text-white">Gestoría propia</p>
                <p className="text-[11px] text-slate-400">Verificación policial, informes de dominio y transferencia.</p>
              </div>
              <div className="space-y-1.5">
                <ShieldCheck className="h-5 w-5 text-red-500" />
                <p className="text-xs font-bold text-white">Cotización real</p>
                <p className="text-[11px] text-slate-400">Valores de referencia transparentes y financiación en cuotas.</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 p-8 sm:p-10">
            {usadoEnviado ? (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-4 py-8">
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                  <CheckCircle2 className="h-7 w-7" />
                </span>
                <h3 className="font-display text-2xl font-bold text-slate-900">
                  ¡Solicitud de tasación recibida!
                </h3>
                <p className="text-sm text-slate-600 max-w-md">
                  Tu consulta ya quedó registrada como nuevo lead en el panel de gestión (`/admin/leads`) para que un asesor comercial te contacte.
                </p>
                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setUsadoEnviado(false)}
                    className="rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-slate-800"
                  >
                    Cotizar otro vehículo
                  </button>
                  <Link
                    href="/catalogo"
                    className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-800 hover:bg-slate-50"
                  >
                    Ver vehículos disponibles
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleEnviarUsado} className="space-y-4">
                <h3 className="font-display text-xl font-bold uppercase text-slate-900">
                  Completá los datos de tu auto
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label htmlFor="u-nombre" className="block text-xs font-semibold text-slate-700 mb-1">
                      Nombre y apellido *
                    </label>
                    <input
                      id="u-nombre"
                      required
                      value={usadoNombre}
                      onChange={(e) => setUsadoNombre(e.target.value)}
                      placeholder="Ej: Marcos Bulacio"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="u-tel" className="block text-xs font-semibold text-slate-700 mb-1">
                      Teléfono / WhatsApp *
                    </label>
                    <input
                      id="u-tel"
                      required
                      value={usadoTelefono}
                      onChange={(e) => setUsadoTelefono(e.target.value)}
                      placeholder="Ej: 3865-451200"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label htmlFor="u-auto" className="block text-xs font-semibold text-slate-700 mb-1">
                      Marca, modelo y año *
                    </label>
                    <input
                      id="u-auto"
                      required
                      value={usadoAuto}
                      onChange={(e) => setUsadoAuto(e.target.value)}
                      placeholder="Ej: VW Gol Trend 2019"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="u-km" className="block text-xs font-semibold text-slate-700 mb-1">
                      Kilometraje aprox.
                    </label>
                    <input
                      id="u-km"
                      type="number"
                      min={0}
                      value={usadoKm}
                      onChange={(e) => setUsadoKm(e.target.value)}
                      placeholder="Ej: 75000"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label htmlFor="u-email" className="block text-xs font-semibold text-slate-700 mb-1">
                      Email
                    </label>
                    <input
                      id="u-email"
                      type="email"
                      value={usadoEmail}
                      onChange={(e) => setUsadoEmail(e.target.value)}
                      placeholder="correo@ejemplo.com"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="u-suc" className="block text-xs font-semibold text-slate-700 mb-1">
                      Sucursal de preferencia
                    </label>
                    <select
                      id="u-suc"
                      value={usadoSucursal}
                      onChange={(e) => setUsadoSucursal(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                    >
                      {sucursales.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.nombre}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 hover:bg-red-700 px-4 py-3 text-sm font-bold text-white transition-colors"
                >
                  <Send className="h-4 w-4" />
                  Solicitar cotización ahora
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
