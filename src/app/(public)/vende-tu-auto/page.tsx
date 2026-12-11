'use client';

import React, { useState } from 'react';
import { CheckCircle2, Send, Zap, FileCheck2, Wallet } from 'lucide-react';
import { useDemoStore } from '@/context/DemoStoreContext';
import { PageBanner } from '@/components/public/PageBanner';

export default function VendeTuAutoPage() {
  const { sucursales, agregarLead } = useDemoStore();

  // Formulario "Vendé tu auto / Tomamos tu usado"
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
    <div>
      <PageBanner
        eyebrow="Permutas y tasaciones"
        title="Tomamos tu usado"
        subtitle="Dejanos los datos de tu vehículo y un asesor te contacta con una cotización clara, sin vueltas."
      />

      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { icon: Zap, titulo: 'Cotización rápida', texto: 'Respondemos en el día con un valor de plaza real.' },
            { icon: FileCheck2, titulo: 'Gestoría incluida', texto: 'Nos ocupamos de la transferencia y los papeles.' },
            { icon: Wallet, titulo: 'Financiación', texto: 'Podés financiar la diferencia en cuotas.' },
          ].map(({ icon: Icon, titulo, texto }) => (
            <div key={titulo} className="card p-5 flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
                <Icon className="h-5 w-5" />
              </span>
              <div>
                <p className="font-display text-lg font-bold text-slate-900">{titulo}</p>
                <p className="text-sm text-slate-500">{texto}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="vende-tu-auto" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="card overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-6 bg-slate-900 text-white p-8 sm:p-10 flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <span className="inline-block rounded-md bg-red-600 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider">
                Llave contra llave
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold uppercase leading-tight">
                Vendé tu auto o entregalo como parte de pago
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                Tomamos usados seleccionados al instante para que subas a un 0KM o a otro usado sin vueltas. Dejanos los datos de tu vehículo y un asesor te contacta.
              </p>
            </div>
            <ul className="space-y-2.5 text-xs text-slate-300">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                Cotización transparente y gestión de transferencia
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                Posibilidad de financiar la diferencia en cuotas
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                Carga directa como posible cliente en el sistema de gestión
              </li>
            </ul>
          </div>

          <div className="lg:col-span-6 p-8 sm:p-10">
            {usadoEnviado ? (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-3 py-6">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                  <CheckCircle2 className="h-6 w-6" />
                </span>
                <h3 className="font-display text-2xl font-bold text-slate-900">
                  ¡Solicitud recibida!
                </h3>
                <p className="text-sm text-slate-600 max-w-sm">
                  Registramos tu consulta como nuevo lead en el panel de gestión para que un asesor te contacte.
                </p>
                <button
                  type="button"
                  onClick={() => setUsadoEnviado(false)}
                  className="btn btn-dark btn-sm"
                >
                  Cotizar otro vehículo
                </button>
              </div>
            ) : (
              <form onSubmit={handleEnviarUsado} className="space-y-4">
                <h3 className="font-display text-xl font-bold uppercase text-slate-900">
                  Datos de tu vehículo y contacto
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label htmlFor="u-nombre" className="label">
                      Nombre y apellido *
                    </label>
                    <input
                      id="u-nombre"
                      required
                      value={usadoNombre}
                      onChange={(e) => setUsadoNombre(e.target.value)}
                      placeholder="Ej: Marcos Bulacio"
                      className="w-full field"
                    />
                  </div>
                  <div>
                    <label htmlFor="u-tel" className="label">
                      Teléfono / WhatsApp *
                    </label>
                    <input
                      id="u-tel"
                      required
                      value={usadoTelefono}
                      onChange={(e) => setUsadoTelefono(e.target.value)}
                      placeholder="Ej: 3865-451200"
                      className="w-full field"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label htmlFor="u-auto" className="label">
                      Marca, modelo y año *
                    </label>
                    <input
                      id="u-auto"
                      required
                      value={usadoAuto}
                      onChange={(e) => setUsadoAuto(e.target.value)}
                      placeholder="Ej: VW Gol Trend 2019"
                      className="w-full field"
                    />
                  </div>
                  <div>
                    <label htmlFor="u-km" className="label">
                      Kilometraje aprox.
                    </label>
                    <input
                      id="u-km"
                      type="number"
                      min={0}
                      value={usadoKm}
                      onChange={(e) => setUsadoKm(e.target.value)}
                      placeholder="Ej: 75000"
                      className="w-full field"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label htmlFor="u-email" className="label">
                      Email
                    </label>
                    <input
                      id="u-email"
                      type="email"
                      value={usadoEmail}
                      onChange={(e) => setUsadoEmail(e.target.value)}
                      placeholder="correo@ejemplo.com"
                      className="w-full field"
                    />
                  </div>
                  <div>
                    <label htmlFor="u-suc" className="label">
                      Sucursal de preferencia
                    </label>
                    <select
                      id="u-suc"
                      value={usadoSucursal}
                      onChange={(e) => setUsadoSucursal(e.target.value)}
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

                <button
                  type="submit"
                  className="btn btn-primary w-full !py-3"
                >
                  <Send className="h-4 w-4" />
                  Solicitar cotización
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
