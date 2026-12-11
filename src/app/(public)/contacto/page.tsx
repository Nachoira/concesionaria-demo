'use client';

import React, { useState } from 'react';
import { Phone, Mail, Instagram, MessageCircle, Send, CheckCircle2 } from 'lucide-react';
import { useDemoStore } from '@/context/DemoStoreContext';
import { CONFIG_CONCESIONARIA } from '@/data/config';
import { PageBanner } from '@/components/public/PageBanner';

export default function ContactoPage() {
  const { sucursales, agregarLead } = useDemoStore();
  const [nombre, setNombre] = useState('');
  const [telefono, setTelefono] = useState('');
  const [email, setEmail] = useState('');
  const [sucursalId, setSucursalId] = useState(sucursales[0]?.id || 'suc-concepcion');
  const [mensaje, setMensaje] = useState('');
  const [enviado, setEnviado] = useState(false);

  const enviar = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre.trim() || !telefono.trim()) return;
    agregarLead({
      nombre,
      telefono,
      email: email || 'sin-correo@automotoresdemo.com.ar',
      origen: 'Web',
      sucursalId,
      notas: mensaje || 'Consulta general desde la página de contacto.',
      proximaAccion: 'Responder consulta de contacto',
    });
    setEnviado(true);
    setNombre('');
    setTelefono('');
    setEmail('');
    setMensaje('');
  };

  const canales = [
    {
      icon: MessageCircle,
      titulo: 'WhatsApp',
      valor: CONFIG_CONCESIONARIA.telefonoPrincipal,
      href: `https://wa.me/${CONFIG_CONCESIONARIA.whatsappPrincipal}`,
    },
    {
      icon: Phone,
      titulo: 'Teléfono',
      valor: CONFIG_CONCESIONARIA.telefonoPrincipal,
      href: `tel:${CONFIG_CONCESIONARIA.telefonoPrincipal.replace(/[^0-9+]/g, '')}`,
    },
    {
      icon: Mail,
      titulo: 'Correo',
      valor: CONFIG_CONCESIONARIA.emailContacto,
      href: `mailto:${CONFIG_CONCESIONARIA.emailContacto}`,
    },
    { icon: Instagram, titulo: 'Instagram', valor: CONFIG_CONCESIONARIA.redes.instagram, href: '#' },
  ];

  return (
    <div>
      <PageBanner
        eyebrow="Hablemos"
        title="Contacto"
        subtitle="Escribinos por el canal que prefieras. Tu consulta entra directo al sistema y un asesor te responde."
      />

      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-4">
          {canales.map(({ icon: Icon, titulo, valor, href }) => (
            <a key={titulo} href={href} className="card card-hover p-5 flex items-center gap-4">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
                <Icon className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">{titulo}</p>
                <p className="font-display text-xl font-bold text-slate-900">{valor}</p>
              </div>
            </a>
          ))}
        </div>

        <div className="lg:col-span-7 card p-8">
          {enviado ? (
            <div className="flex flex-col items-center justify-center text-center space-y-3 py-12">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                <CheckCircle2 className="h-7 w-7" />
              </span>
              <h2 className="font-display text-3xl font-bold text-slate-900">¡Mensaje recibido!</h2>
              <p className="text-sm text-slate-500 max-w-sm">
                Tu consulta ya figura como posible cliente en el sistema de gestión.
              </p>
              <button type="button" onClick={() => setEnviado(false)} className="btn btn-dark btn-sm">
                Enviar otra consulta
              </button>
            </div>
          ) : (
            <form onSubmit={enviar} className="space-y-4">
              <h2 className="font-display text-3xl font-bold text-slate-900">Escribinos</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="c-nombre" className="label">Nombre y apellido *</label>
                  <input id="c-nombre" required value={nombre} onChange={(e) => setNombre(e.target.value)} className="field w-full" />
                </div>
                <div>
                  <label htmlFor="c-tel" className="label">Teléfono / WhatsApp *</label>
                  <input id="c-tel" required value={telefono} onChange={(e) => setTelefono(e.target.value)} className="field w-full" />
                </div>
                <div>
                  <label htmlFor="c-mail" className="label">Correo</label>
                  <input id="c-mail" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="field w-full" />
                </div>
                <div>
                  <label htmlFor="c-suc" className="label">Sucursal</label>
                  <select id="c-suc" value={sucursalId} onChange={(e) => setSucursalId(e.target.value)} className="field w-full">
                    {sucursales.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.nombre}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label htmlFor="c-msg" className="label">Mensaje</label>
                <textarea id="c-msg" rows={4} value={mensaje} onChange={(e) => setMensaje(e.target.value)} className="field w-full" placeholder="Contanos qué auto buscás o en qué podemos ayudarte" />
              </div>
              <button type="submit" className="btn btn-primary !py-3">
                <Send className="h-4 w-4" />
                Enviar consulta
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
