'use client';

import React from 'react';
import Link from 'next/link';
import { MapPin, Phone, Clock, MessageCircle, ArrowRight, Car } from 'lucide-react';
import { useDemoStore } from '@/context/DemoStoreContext';
import { PageBanner } from '@/components/public/PageBanner';
import { SellerPhoto } from '@/components/shared/SellerPhoto';

export default function SucursalesPage() {
  const { sucursales, vehiculos, empleados } = useDemoStore();

  return (
    <div>
      <PageBanner
        eyebrow="Presencia regional"
        title="Nuestras sucursales"
        subtitle="Visitá cualquiera de nuestras sedes para ver las unidades en persona, hacer un test drive o tasar tu vehículo."
      />

      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 space-y-6">
        {sucursales.map((suc, idx) => {
          const stock = vehiculos.filter((v) => v.sucursalId === suc.id && v.publicado && v.estado !== 'vendido').length;
          const gerente = empleados.find((e) => e.id === suc.gerenteId);
          const equipo = empleados.filter((e) => e.sucursalId === suc.id && e.rol !== 'admin');
          return (
            <article key={suc.id} className="card overflow-hidden grid grid-cols-1 lg:grid-cols-12">
              <div className="relative lg:col-span-4 bg-slate-950 text-white p-8 flex flex-col justify-between min-h-[240px] overflow-hidden">
                <div className="pointer-events-none absolute -bottom-16 -right-16 h-56 w-56 rounded-full bg-red-600/30 blur-3xl" />
                <span className="font-display text-7xl font-bold text-white/10 leading-none">0{idx + 1}</span>
                <div className="relative">
                  <h2 className="font-display text-4xl font-bold tracking-tight leading-tight">
                    {suc.nombre.replace('Sucursal ', '')}
                  </h2>
                  <p className="text-sm text-slate-300 mt-1">{suc.ciudad}</p>
                  <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold">
                    <Car className="h-3.5 w-3.5 text-red-400" />
                    {stock} unidades en stock
                  </span>
                </div>
              </div>

              <div className="lg:col-span-8 p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4 text-sm text-slate-600">
                  <p className="flex items-start gap-3">
                    <MapPin className="h-5 w-5 text-red-600 shrink-0" />
                    <span>
                      <strong className="block text-slate-900">Dirección</strong>
                      {suc.direccion}, {suc.ciudad}
                    </span>
                  </p>
                  <p className="flex items-start gap-3">
                    <Phone className="h-5 w-5 text-red-600 shrink-0" />
                    <span>
                      <strong className="block text-slate-900">Teléfono</strong>
                      {suc.telefono}
                    </span>
                  </p>
                  <p className="flex items-start gap-3">
                    <Clock className="h-5 w-5 text-red-600 shrink-0" />
                    <span>
                      <strong className="block text-slate-900">Horarios</strong>
                      {suc.horarios}
                    </span>
                  </p>

                  <div className="flex flex-wrap gap-2.5 pt-2">
                    <a
                      href={`https://wa.me/${suc.whatsapp}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-primary btn-sm"
                    >
                      <MessageCircle className="h-4 w-4" />
                      WhatsApp
                    </a>
                    <Link href={`/catalogo?sucursal=${suc.id}`} className="btn btn-secondary btn-sm">
                      Ver autos de esta sucursal
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>

                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Quiénes te atienden</p>
                  <div className="space-y-3">
                    {equipo.map((emp) => (
                      <div key={emp.id} className="flex items-center gap-3">
                        <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full ring-2 ring-slate-100">
                          <SellerPhoto empleado={emp} variante="avatar" />
                        </div>
                        <div className="leading-tight">
                          <p className="text-sm font-bold text-slate-900">{emp.nombre}</p>
                          <p className="text-xs text-slate-500">
                            {emp.id === gerente?.id ? 'Gerente de sucursal' : 'Asesor comercial'}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}
