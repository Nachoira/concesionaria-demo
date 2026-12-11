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
  Repeat,
  CheckCircle2,
} from 'lucide-react';
import { useDemoStore } from '@/context/DemoStoreContext';
import { CONFIG_CONCESIONARIA } from '@/data/config';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { SellerPhoto } from '@/components/shared/SellerPhoto';

type Rol = 'admin' | 'gerente' | 'vendedor';

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  roles: Rol[];
}

interface NavGroup {
  titulo: string;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    titulo: 'Principal',
    items: [
      { href: '/admin', label: 'Panel general', icon: LayoutDashboard, roles: ['admin', 'gerente', 'vendedor'] },
      { href: '/admin/reportes', label: 'Reportes', icon: BarChart3, roles: ['admin', 'gerente'] },
    ],
  },
  {
    titulo: 'Comercial',
    items: [
      { href: '/admin/leads', label: 'Posibles clientes', icon: Kanban, roles: ['admin', 'gerente', 'vendedor'] },
      { href: '/admin/clientes', label: 'Clientes', icon: Users, roles: ['admin', 'gerente', 'vendedor'] },
      { href: '/admin/ventas', label: 'Ventas', icon: BadgeDollarSign, roles: ['admin', 'gerente', 'vendedor'] },
      { href: '/admin/agenda', label: 'Agenda y test drive', icon: CalendarDays, roles: ['admin', 'gerente', 'vendedor'] },
    ],
  },
  {
    titulo: 'Gestión',
    items: [
      { href: '/admin/vehiculos', label: 'Vehículos y stock', icon: Car, roles: ['admin', 'gerente', 'vendedor'] },
      { href: '/admin/sucursales', label: 'Sucursales', icon: Building2, roles: ['admin', 'gerente'] },
      { href: '/admin/vendedores', label: 'Equipo', icon: UserCog, roles: ['admin', 'gerente'] },
    ],
  },
];

const ROL_ETIQUETA: Record<Rol, string> = {
  admin: 'Dueño / Administrador',
  gerente: 'Gerente de sucursal',
  vendedor: 'Vendedor',
};

const TITULOS: Record<string, string> = {
  '/admin': 'Panel general',
  '/admin/reportes': 'Reportes',
  '/admin/leads': 'Posibles clientes',
  '/admin/clientes': 'Clientes',
  '/admin/ventas': 'Ventas',
  '/admin/agenda': 'Agenda y test drive',
  '/admin/vehiculos': 'Vehículos y stock',
  '/admin/sucursales': 'Sucursales',
  '/admin/vendedores': 'Equipo',
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    usuarioActual,
    sucursales,
    vehiculos,
    clientes,
    leads,
    leadsVisiblesAdmin,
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

  useEffect(() => {
    if (!toastMsg) return;
    const t = setTimeout(() => setToastMsg(''), 4000);
    return () => clearTimeout(t);
  }, [toastMsg]);

  if (pathname === '/admin/login') {
    return <>{children}</>;
  }

  if (!usuarioActual) {
    return null;
  }

  const sucursalUsuario = sucursales.find((s) => s.id === usuarioActual.sucursalId);
  const leadsNuevos = leadsVisiblesAdmin.filter((l) => l.etapa === 'Nuevo').length;
  const tituloPagina = TITULOS[pathname] || 'Panel de gestión';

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

  const renderNav = (alNavegar?: () => void) => (
    <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-6" aria-label="Menú de administración">
      {NAV_GROUPS.map((grupo) => {
        const visibles = grupo.items.filter((item) => item.roles.includes(usuarioActual.rol));
        if (visibles.length === 0) return null;
        return (
          <div key={grupo.titulo}>
            <p className="px-3 mb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">
              {grupo.titulo}
            </p>
            <div className="space-y-0.5">
              {visibles.map((item) => {
                const Icon = item.icon;
                const activo = item.href === '/admin' ? pathname === '/admin' : pathname.startsWith(item.href);
                const badge = item.href === '/admin/leads' && leadsNuevos > 0 ? leadsNuevos : 0;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={alNavegar}
                    className={`group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-semibold transition-all ${
                      activo
                        ? 'bg-white/10 text-white'
                        : 'text-slate-400 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    {activo && (
                      <span className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-red-500" />
                    )}
                    <Icon className={`h-[18px] w-[18px] shrink-0 ${activo ? 'text-red-400' : 'text-slate-500 group-hover:text-slate-300'}`} />
                    <span className="flex-1">{item.label}</span>
                    {badge > 0 && (
                      <span className="rounded-full bg-red-600 px-2 py-0.5 text-[10px] font-bold text-white">
                        {badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        );
      })}
    </nav>
  );

  const tarjetaUsuario = (
    <div className="p-3 border-t border-white/10">
      <div className="rounded-2xl bg-white/5 p-3 space-y-3">
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 shrink-0 overflow-hidden rounded-full ring-2 ring-white/20">
            <SellerPhoto empleado={usuarioActual} variante="avatar" />
          </div>
          <div className="min-w-0 leading-tight">
            <p className="text-sm font-bold text-white truncate">{usuarioActual.nombre}</p>
            <p className="text-[11px] font-medium text-red-300">{ROL_ETIQUETA[usuarioActual.rol]}</p>
            {sucursalUsuario && usuarioActual.rol !== 'admin' && (
              <p className="text-[11px] text-slate-400 truncate">
                {sucursalUsuario.nombre.replace('Sucursal ', '')}
              </p>
            )}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Link
            href="/admin/login"
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-white/10 hover:bg-white/20 px-2.5 py-2 text-[11px] font-semibold text-white transition-colors"
          >
            <Repeat className="h-3.5 w-3.5" />
            Cambiar rol
          </Link>
          <button
            type="button"
            onClick={() => {
              cerrarSesion();
              router.push('/admin/login');
            }}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-white/10 hover:bg-red-600 px-2.5 py-2 text-[11px] font-semibold text-white transition-colors"
          >
            <LogOut className="h-3.5 w-3.5" />
            Salir
          </button>
        </div>
      </div>
    </div>
  );

  const marca = (
    <div className="flex h-[72px] items-center gap-3 px-5 border-b border-white/10">
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-red-500 to-red-700 text-white shadow-lg shadow-red-900/40">
        <Car className="h-5 w-5" />
      </span>
      <div className="leading-tight">
        <span className="font-display text-lg font-bold tracking-wide block text-white whitespace-nowrap">
          {CONFIG_CONCESIONARIA.nombre}
        </span>
        <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500 whitespace-nowrap">
          Sistema de gestión
        </span>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F6F7F9] text-slate-900 flex">
      {/* Sidebar escritorio */}
      <aside className="hidden lg:flex lg:w-[272px] lg:flex-col lg:fixed lg:inset-y-0 bg-slate-950 text-white">
        {marca}
        {renderNav()}
        {tarjetaUsuario}
      </aside>

      {/* Sidebar móvil */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
          <aside className="relative w-[280px] max-w-[85vw] bg-slate-950 text-white flex flex-col z-10 fade-in">
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Cerrar menú"
              className="absolute right-3 top-5 p-1.5 text-slate-400 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
            {marca}
            {renderNav(() => setSidebarOpen(false))}
            {tarjetaUsuario}
          </aside>
        </div>
      )}

      {/* Contenido principal */}
      <div className="flex-1 lg:pl-[272px] flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-[72px] bg-white/85 backdrop-blur border-b border-slate-200/80 px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Abrir menú"
              className="lg:hidden icon-btn h-10 w-10"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="hidden xl:block shrink-0 mr-3">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                {sucursalUsuario && usuarioActual.rol !== 'admin'
                  ? sucursalUsuario.nombre
                  : 'Todas las sucursales'}
              </p>
              <p className="font-display text-xl font-bold text-slate-900 leading-tight">{tituloPagina}</p>
            </div>

            <div className="relative flex-1 max-w-md">
              <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={busquedaGlobal}
                onChange={(e) => setBusquedaGlobal(e.target.value)}
                placeholder="Buscar auto, cliente o lead…"
                aria-label="Búsqueda global"
                className="field w-full !rounded-full !bg-slate-100 !border-transparent !shadow-none pl-10 pr-4 !py-2 text-sm"
              />
              {resultadosBusqueda.length > 0 && (
                <div className="absolute left-0 right-0 mt-2 rounded-2xl border border-slate-200 bg-white shadow-2xl py-2 z-40 fade-in">
                  {resultadosBusqueda.map((res) => (
                    <Link
                      key={`${res.sub}-${res.id}`}
                      href={res.href}
                      onClick={() => setBusquedaGlobal('')}
                      className="flex items-center justify-between px-4 py-2.5 text-sm hover:bg-slate-50"
                    >
                      <span className="font-semibold text-slate-900 truncate">{res.titulo}</span>
                      <span className="badge border-slate-200 bg-slate-100 text-slate-600 ml-2 shrink-0">
                        {res.sub}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link href="/" className="btn btn-secondary btn-sm">
              <span className="hidden sm:inline">Ver sitio web</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={() => setResetDialogOpen(true)}
              className="btn btn-sm border border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100"
              title="Restablecer datos de demostración"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Reiniciar demo</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-[1400px] w-full mx-auto fade-in">{children}</main>
      </div>

      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-[60] flex items-center gap-3 rounded-2xl bg-slate-900 px-5 py-3.5 text-sm font-semibold text-white shadow-2xl fade-up">
          <CheckCircle2 className="h-5 w-5 text-emerald-400" />
          {toastMsg}
        </div>
      )}

      <ConfirmDialog
        open={resetDialogOpen}
        onClose={() => setResetDialogOpen(false)}
        onConfirm={() => {
          restablecerDemo();
          setToastMsg('Datos de demostración restablecidos.');
        }}
        title="Reiniciar datos de la demo"
        message="Se borrarán los cambios hechos en este navegador y volverán los vehículos, clientes, leads, ventas y agenda iniciales."
        confirmLabel="Sí, reiniciar"
      />
    </div>
  );
}
