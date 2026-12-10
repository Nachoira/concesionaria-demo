'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Car, Menu, X, ShieldCheck, Phone, LayoutGrid, Building2, BadgeDollarSign, Home } from 'lucide-react';
import { CONFIG_CONCESIONARIA } from '@/data/config';

const NAV_ITEMS = [
  { href: '/', label: 'Inicio', icon: Home },
  { href: '/catalogo', label: 'Catálogo', icon: LayoutGrid },
  { href: '/sucursales', label: 'Sucursales', icon: Building2 },
  { href: '/vende-tu-auto', label: 'Tomamos tu usado', icon: BadgeDollarSign },
];

export function Navbar() {
  const [menuAbierto, setMenuAbierto] = useState(false);
  const pathname = usePathname();

  const isActivo = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className="sticky top-0 z-40 bg-slate-950/95 backdrop-blur-md border-b border-slate-800/90 text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-600 text-white shadow-sm shadow-red-600/30">
              <Car className="h-5 w-5" />
            </span>
            <div className="leading-none">
              <span className="font-display text-xl font-extrabold uppercase tracking-wide text-white">
                {CONFIG_CONCESIONARIA.nombre}
              </span>
              <span className="block text-[10px] font-medium uppercase tracking-widest text-slate-400">
                0KM &amp; Usados
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1.5 text-sm font-medium" aria-label="Navegación principal">
            {NAV_ITEMS.map((item) => {
              const activo = isActivo(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-lg px-3.5 py-2 transition-colors ${
                    activo
                      ? 'bg-red-600 text-white font-semibold'
                      : 'text-slate-300 hover:bg-slate-900 hover:text-white'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            <a
              href={`tel:${CONFIG_CONCESIONARIA.telefonoPrincipal.replace(/[^0-9+]/g, '')}`}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white px-2.5 py-1.5"
            >
              <Phone className="h-3.5 w-3.5 text-red-500" />
              {CONFIG_CONCESIONARIA.telefonoPrincipal}
            </a>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 px-3.5 py-2 text-xs font-semibold text-white transition-colors"
            >
              <ShieldCheck className="h-4 w-4 text-red-500" />
              Sistema Gestión
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMenuAbierto((prev) => !prev)}
            aria-label={menuAbierto ? 'Cerrar menú' : 'Abrir menú'}
            className="md:hidden rounded-lg p-2 text-slate-300 hover:bg-slate-800 hover:text-white"
          >
            {menuAbierto ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {menuAbierto && (
        <div className="md:hidden border-t border-slate-800 bg-slate-900 px-4 py-4 space-y-2">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const activo = isActivo(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuAbierto(false)}
                className={`flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium ${
                  activo ? 'bg-red-600 text-white font-semibold' : 'text-slate-200 hover:bg-slate-800'
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
          <div className="pt-2 border-t border-slate-800">
            <Link
              href="/admin"
              onClick={() => setMenuAbierto(false)}
              className="flex items-center justify-center gap-2 w-full rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 px-4 py-2.5 text-sm font-semibold text-white"
            >
              <ShieldCheck className="h-4 w-4 text-red-500" />
              Ingresar a Gestión (/admin)
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
