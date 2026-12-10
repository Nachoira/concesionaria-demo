'use client';

import React from 'react';
import Link from 'next/link';
import {
  MapPin,
  Phone,
  Clock,
  ArrowLeft,
  ArrowRight,
  Building2,
  MessageCircle,
  UserCheck,
} from 'lucide-react';
import { useDemoStore } from '@/context/DemoStoreContext';
import { buildWhatsAppUrl } from '@/utils/formatters';
import { SellerAvatar } from '@/components/public/SellerAvatar';

export default function SucursalesPage() {
  const { sucursales, vehiculos, empleados } = useDemoStore();

  const catalogoPublico = vehiculos.filter((v) => v.publicado && v.estado !== 'vendido');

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
              <Building2 className="h-5 w-5" />
            </span>
            <div>
              <h1 className="font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight">
                Nuestras Sucursales
              </h1>
              <p className="text-xs sm:text-sm text-slate-400">
                Salones de venta y atención personalizada en Concepción, Aguilares y Monteros
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-7">
          {sucursales.map((suc) => {
            const stockSucursal = catalogoPublico.filter((v) => v.sucursalId === suc.id).length;
            const equipoSucursal = empleados.filter(
              (e) => e.activo && e.sucursalId === suc.id && (e.rol === 'vendedor' || e.rol === 'gerente')
            );
            const waUrl = buildWhatsAppUrl(
              suc.whatsapp,
              `Hola ${suc.nombre}, quisiera coordinar una visita al salón.`
            );

            return (
              <article
                key={suc.id}
                className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 flex flex-col justify-between gap-6 shadow-sm"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-red-600">
                        {suc.ciudad}
                      </span>
                      <h2 className="font-display text-2xl font-extrabold text-slate-900">
                        {suc.nombre}
                      </h2>
                    </div>
                    <span className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white shrink-0">
                      {stockSucursal} autos
                    </span>
                  </div>

                  <div className="space-y-2.5 pt-2 border-t border-slate-100 text-sm text-slate-600">
                    <p className="flex items-start gap-2.5">
                      <MapPin className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
                      <span>
                        {suc.direccion}, <strong>{suc.ciudad}</strong>
                      </span>
                    </p>
                    <p className="flex items-center gap-2.5">
                      <Phone className="h-4 w-4 text-red-600 shrink-0" />
                      <span>{suc.telefono}</span>
                    </p>
                    <p className="flex items-start gap-2.5 text-xs text-slate-500">
                      <Clock className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
                      <span>{suc.horarios}</span>
                    </p>
                  </div>

                  {/* Asesores asignados a esta sucursal */}
                  <div className="pt-3 border-t border-slate-100 space-y-2.5">
                    <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                      <UserCheck className="h-3.5 w-3.5 text-red-600" />
                      Equipo en sucursal
                    </p>
                    <div className="space-y-2">
                      {equipoSucursal.map((emp) => (
                        <div
                          key={emp.id}
                          className="flex items-center gap-2.5 rounded-xl bg-slate-50 border border-slate-200/70 p-2"
                        >
                          <SellerAvatar
                            nombre={emp.nombre}
                            fotoUrl={emp.fotoUrl}
                            className="h-9 w-9 rounded-full shrink-0 text-xs"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-bold text-slate-900 truncate">{emp.nombre}</p>
                            <p className="text-[11px] text-slate-500 truncate">
                              {emp.rol === 'gerente' ? 'Gerente Comercial' : 'Asesor de Ventas'}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-2.5 pt-2">
                  <Link
                    href={`/catalogo?sucursal=${suc.id}`}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 hover:bg-red-600 px-4 py-2.5 text-xs font-bold text-white transition-colors"
                  >
                    Ver stock de esta sucursal
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 px-4 py-2.5 text-xs font-bold text-emerald-800 transition-colors"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Escribir por WhatsApp
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
