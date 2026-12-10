'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Car,
  Building2,
  Users,
  Kanban,
  BadgeDollarSign,
  UserCog,
  CalendarDays,
  BarChart3,
  RotateCcw,
  LogOut,
  ExternalLink,
  Search,
  Menu,
  X,
} from 'lucide-react';
import { useDemoStore } from '@/context/DemoStoreContext';
import { CONFIG_CONCESIONARIA } from '@/data/config';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  roles: Array<'admin' | 'gerente' | 'vendedor'>;
}

const NAV_ITEMS: NavItem[] = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard, roles: ['admin', 'gerente', 'vendedor'] },
  { href: '/admin/vehiculos', label: 'Vehículos / Stock', icon: Car, roles: ['admin', 'gerente', 'vendedor'] },
  { href: '/admin/sucursales', label: 'Sucursales', icon: Building2, roles: ['admin', 'gerente'] },
  { href: '/admin/leads', label: 'Leads (Kanban)', icon: Kanban, roles: ['admin', 'gerente', 'vendedor'] },
  { href: '/admin/clientes', label: 'Clientes', icon: Users, roles: ['admin', 'gerente', 'vendedor'] },
  { href: '/admin/ventas', label: 'Ventas', icon: BadgeDollarSign, roles: ['admin', 'gerente', 'vendedor'] },
  { href: '/admin/vendedores', label: 'Vendedores / Equipo', icon: UserCog, roles: ['admin', 'gerente'] },
  { href: '/admin/agenda', label: 'Agenda / Test Drive', icon: CalendarDays, roles: ['admin', 'gerente', 'vendedor'] },
  { href: '/admin/reportes', label: 'Reportes & CSV', icon: BarChart3, roles: ['admin', 'gerente'] },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    usuarioActual,
    sucursales,
    vehiculos,
    clientes,
    leads,
    restablecerDemo,
    cerrarSesion,
  } = useDemoStore();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [resetDialogOpen, setResetDialogOpen] = useState(false);
  const [busquedaGlobal, setBusquedaGlobal] = useState('');
  const [toastMsg, setToastMsg] = useState('');

  useEffect(() => {
    if (pathname !== '/admin/login' && !usuarioActual) {
      router.replace('/admin/login');
    }
  }, [pathname, usuarioActual, router]);

  if (pathname === '/admin/login') {
    return <>{children}</>;
  }

  if (!usuarioActual) {
    return null;
  }

  const menuPermitido = NAV_ITEMS.filter((item) => item.roles.includes(usuarioActual.rol));
  const sucursalUsuario = sucursales.find((s) => s.id === usuarioActual.sucursalId);

  const rolEtiqueta: Record<string, string> = {
    admin: 'Dueño / Administrador',
    gerente: 'Gerente de sucursal',
    vendedor: 'Vendedor',
  };

  const q = busquedaGlobal.trim().toLowerCase();
  const resultadosBusqueda = q
    ? [
        ...vehiculos
          .filter((v) => `${v.marca} ${v.modelo} ${v.version} ${v.anio}`.toLowerCase().includes(q))
          .slice(0, 3)
          .map((v) => ({ id: v.id, titulo: `${v.marca} ${v.modelo} (${v.anio})`, sub: 'Vehículo', href: '/admin/vehiculos' })),
        ...clientes
          .filter((c) => `${c.nombre} ${c.telefono} ${c.dni}`.toLowerCase().includes(q))
          .slice(0, 3)
          .map((c) => ({ id: c.id, titulo: c.nombre, sub: 'Cliente', href: '/admin/clientes' })),
        ...leads
          .filter((l) => `${l.nombre} ${l.telefono} ${l.etapa}`.toLowerCase().includes(q))
          .slice(0, 3)
          .map((l) => ({ id: l.id, titulo: `${l.nombre} · ${l.etapa}`, sub: 'Lead', href: '/admin/leads' })),
      ]
    : [];

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex">
      {/* Sidebar escritorio */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-slate-950 text-white border-r border-slate-800">
        <div className="flex h-16 items-center gap-2.5 px-5 border-b border-slate-800">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-600 text-white">
            <Car className="h-4 w-4" />
          </span>
          <div className="leading-tight">
            <span className="font-display text-lg font-extrabold uppercase tracking-wide block">
              {CONFIG_CONCESIONARIA.nombre}
            </span>
            <span className="text-[10px] uppercase tracking-widest text-slate-400">
              Gestión Interna
            </span>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Menú de administración">
          {menuPermitido.map((item) => {
            const Icon = item.icon;
            const activo = item.href === '/admin' ? pathname === '/admin' : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-xs font-semibold transition-colors ${
                  activo
                    ? 'bg-red-600 text-white'
                    : 'text-slate-300 hover:bg-slate-900 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800 space-y-3 bg-slate-900/50">
          <div className="text-xs">
            <p className="font-bold text-white truncate">{usuarioActual.nombre}</p>
            <p className="text-[11px] text-red-400 font-semibold">{rolEtiqueta[usuarioActual.rol]}</p>
            {sucursalUsuario && (
              <p className="text-[11px] text-slate-400 truncate mt-0.5">
                {sucursalUsuario.nombre.replace('Sucursal ', '')}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Link
              href="/admin/login"
              className="rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 px-2.5 py-1.5 text-[11px] font-semibold text-center text-slate-200"
            >
              Cambiar rol
            </Link>
            <button
              type="button"
              onClick={() => {
                cerrarSesion();
                router.push('/admin/login');
              }}
              className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-700 bg-slate-900 hover:bg-red-950 hover:border-red-800 px-2.5 py-1.5 text-[11px] font-semibold text-slate-200"
            >
              <LogOut className="h-3 w-3" />
              Salir
            </button>
          </div>
        </div>
      </aside>

      {/* Sidebar móvil */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-950/70" onClick={() => setSidebarOpen(false)} />
          <aside className="relative w-64 max-w-[80vw] bg-slate-950 text-white flex flex-col z-10">
            <div className="flex h-16 items-center justify-between px-4 border-b border-slate-800">
              <span className="font-display text-lg font-extrabold uppercase">
                {CONFIG_CONCESIONARIA.nombre}
              </span>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                aria-label="Cerrar menú"
                className="p-1.5 text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
              {menuPermitido.map((item) => {
                const Icon = item.icon;
                const activo = item.href === '/admin' ? pathname === '/admin' : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-xs font-semibold ${
                      activo ? 'bg-red-600 text-white' : 'text-slate-300 hover:bg-slate-900'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
            <div className="p-3 border-t border-slate-800 space-y-2">
              <Link
                href="/admin/login"
                onClick={() => setSidebarOpen(false)}
                className="block rounded-lg bg-slate-800 px-3 py-2 text-center text-xs font-semibold text-white"
              >
                Cambiar rol de prueba
              </Link>
            </div>
          </aside>
        </div>
      )}

      {/* Contenido principal */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-1 max-w-md relative">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Abrir menú"
              className="lg:hidden rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-100"
            >
              <Menu className="h-4 w-4" />
            </button>

            <div className="relative flex-1">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={busquedaGlobal}
                onChange={(e) => setBusquedaGlobal(e.target.value)}
                placeholder="Buscar auto, cliente o lead..."
                aria-label="Búsqueda global"
                className="w-full rounded-lg border border-slate-200 bg-slate-50 focus:bg-white pl-9 pr-3 py-1.5 text-xs text-slate-900"
              />
              {resultadosBusqueda.length > 0 && (
                <div className="absolute left-0 right-0 mt-1.5 rounded-xl border border-slate-200 bg-white shadow-lg py-1.5 z-40">
                  {resultadosBusqueda.map((res) => (
                    <Link
                      key={`${res.sub}-${res.id}`}
                      href={res.href}
                      onClick={() => setBusquedaGlobal('')}
                      className="flex items-center justify-between px-3 py-2 text-xs hover:bg-slate-50"
                    >
                      <span className="font-semibold text-slate-900 truncate">{res.titulo}</span>
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-600 ml-2 shrink-0">
                        {res.sub}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <Link
              href="/"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700"
            >
              <span className="hidden sm:inline">Ver landing</span>
              <ExternalLink className="h-3.5 w-3.5 text-slate-500" />
            </Link>

            <button
              type="button"
              onClick={() => setResetDialogOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 hover:bg-amber-100 px-2.5 py-1.5 text-xs font-semibold text-amber-900"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Restablecer datos de demo</span>
              <span className="sm:hidden">Reset</span>
            </button>
          </div>
        </header>

        {toastMsg && (
          <div className="mx-4 sm:mx-6 mt-4 rounded-lg bg-emerald-600 text-white px-4 py-2.5 text-xs font-semibold flex items-center justify-between">
            <span>{toastMsg}</span>
            <button type="button" onClick={() => setToastMsg('')} className="underline ml-3">
              Cerrar
            </button>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>

      <ConfirmDialog
        open={resetDialogOpen}
        onClose={() => setResetDialogOpen(false)}
        onConfirm={() => {
          restablecerDemo();
          setToastMsg('Datos de demostración restablecidos a su estado original.');
        }}
        title="Restablecer datos de demo"
        message="Se borrarán los cambios realizados en este navegador y volverán los 25 vehículos, 20 clientes, 15 leads, 12 ventas y agenda inicial."
        confirmLabel="Sí, restablecer"
      />
    </div>
  );
}
