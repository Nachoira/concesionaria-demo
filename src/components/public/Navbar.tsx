'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Car, Menu, X, ShieldCheck, Phone } from 'lucide-react';
import { CONFIG_CONCESIONARIA } from '@/data/config';

const LINKS = [
  { href: '/', label: 'Inicio' },
  { href: '/catalogo', label: 'Catálogo' },
  { href: '/sucursales', label: 'Sucursales' },
  { href: '/vende-tu-auto', label: 'Tomamos tu usado' },
  { href: '/contacto', label: 'Contacto' },
];

export function Navbar() {
  const pathname = usePathname();
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMenuAbierto(false);
  }, [pathname]);

  const activo = (href: string) =>
    href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header
      className={`sticky top-0 z-40 text-white transition-all ${
        scrolled ? 'bg-slate-950/95 backdrop-blur shadow-lg shadow-slate-950/20' : 'bg-slate-950'
      } border-b border-white/10`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-[72px] items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3 shrink-0">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-red-500 to-red-700 text-white shadow-lg shadow-red-900/40">
              <Car className="h-5 w-5" />
            </span>
            <div className="leading-none">
              <span className="font-display text-2xl font-bold tracking-wide text-white">
                {CONFIG_CONCESIONARIA.nombre}
              </span>
              <span className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-400 mt-0.5">
                0KM &amp; Usados
              </span>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-1" aria-label="Navegación principal">
            {LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                  activo(l.href)
                    ? 'bg-white/10 text-white'
                    : 'text-slate-300 hover:text-white hover:bg-white/5'
                }`}
              >
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="hidden lg:flex items-center gap-3">
            <a
              href={`tel:${CONFIG_CONCESIONARIA.telefonoPrincipal.replace(/[^0-9+]/g, '')}`}
              className="inline-flex items-center gap-2 text-xs font-semibold text-slate-300 hover:text-white"
            >
              <Phone className="h-3.5 w-3.5 text-red-500" />
              {CONFIG_CONCESIONARIA.telefonoPrincipal}
            </a>
            <Link href="/admin" className="btn btn-primary btn-sm">
              <ShieldCheck className="h-4 w-4" />
              Sistema de gestión
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMenuAbierto((prev) => !prev)}
            aria-label={menuAbierto ? 'Cerrar menú' : 'Abrir menú'}
            className="lg:hidden rounded-xl p-2.5 text-slate-200 hover:bg-white/10"
          >
            {menuAbierto ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {menuAbierto && (
        <div className="lg:hidden border-t border-white/10 bg-slate-950 px-4 py-4 space-y-1 fade-in">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`block rounded-xl px-4 py-3 text-sm font-semibold ${
                activo(l.href) ? 'bg-white/10 text-white' : 'text-slate-300 hover:bg-white/5'
              }`}
            >
              {l.label}
            </Link>
          ))}
          <Link href="/admin" className="btn btn-primary w-full mt-3">
            <ShieldCheck className="h-4 w-4" />
            Ingresar al sistema de gestión
          </Link>
        </div>
      )}
    </header>
  );
}
