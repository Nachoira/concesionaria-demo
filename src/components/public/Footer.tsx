import React from 'react';
import Link from 'next/link';
import { Car, MapPin, Phone, Mail, Instagram } from 'lucide-react';
import { CONFIG_CONCESIONARIA } from '@/data/config';
import { SUCURSALES_SEED } from '@/data/seedData';

export function Footer() {
  return (
    <footer id="contacto" className="bg-slate-950 text-slate-300 border-t border-slate-800">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-600 text-white">
                <Car className="h-4 w-4" />
              </span>
              <span className="font-display text-xl font-extrabold uppercase text-white">
                {CONFIG_CONCESIONARIA.nombre}
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              {CONFIG_CONCESIONARIA.tagline}. Unidades peritadas, gestoría propia y atención personalizada en cada sucursal.
            </p>
            <div className="space-y-1.5 text-xs text-slate-300 pt-1">
              <p className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 text-red-500 shrink-0" />
                {CONFIG_CONCESIONARIA.telefonoPrincipal}
              </p>
              <p className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-red-500 shrink-0" />
                {CONFIG_CONCESIONARIA.emailContacto}
              </p>
              <p className="flex items-center gap-2">
                <Instagram className="h-3.5 w-3.5 text-red-500 shrink-0" />
                {CONFIG_CONCESIONARIA.redes.instagram}
              </p>
            </div>
          </div>

          <div className="lg:col-span-2">
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white mb-3">
              Nuestras Sucursales
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {SUCURSALES_SEED.map((suc) => (
                <Link
                  key={suc.id}
                  href={`/catalogo?sucursal=${suc.id}`}
                  className="block rounded-lg border border-slate-800 bg-slate-900/70 hover:border-slate-700 p-3 text-xs space-y-1 transition-colors"
                >
                  <p className="font-bold text-white">{suc.nombre.replace('Sucursal ', '')}</p>
                  <p className="flex items-start gap-1.5 text-slate-400">
                    <MapPin className="h-3.5 w-3.5 text-red-500 shrink-0 mt-0.5" />
                    <span>{suc.direccion}, {suc.ciudad}</span>
                  </p>
                  <p className="text-slate-400">Tel: {suc.telefono}</p>
                  <p className="text-[11px] text-slate-500">{suc.horarios}</p>
                </Link>
              ))}
            </div>
          </div>

          <div className="space-y-2.5">
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Navegación
            </h3>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/" className="hover:text-white transition-colors">
                  Portada y equipo comercial
                </Link>
              </li>
              <li>
                <Link href="/catalogo" className="hover:text-white transition-colors">
                  Catálogo completo de vehículos
                </Link>
              </li>
              <li>
                <Link href="/sucursales" className="hover:text-white transition-colors">
                  Sucursales y horarios
                </Link>
              </li>
              <li>
                <Link href="/vende-tu-auto" className="hover:text-white transition-colors">
                  Cotizar / entregar mi usado
                </Link>
              </li>
              <li>
                <Link href="/admin" className="font-semibold text-red-400 hover:text-red-300 transition-colors">
                  Panel de Gestión Interno
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} {CONFIG_CONCESIONARIA.nombre}. Todos los derechos reservados.</p>
          <p>Demo interactiva con datos de ejemplo y almacenamiento local.</p>
        </div>
      </div>
    </footer>
  );
}
