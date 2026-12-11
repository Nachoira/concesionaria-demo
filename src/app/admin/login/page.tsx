'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  Car,
  Kanban,
  BarChart3,
  Building2,
  ShieldCheck,
  Lock,
  Mail,
} from 'lucide-react';
import { useDemoStore } from '@/context/DemoStoreContext';
import { CONFIG_CONCESIONARIA } from '@/data/config';
import { EMPLEADOS_SEED } from '@/data/seedData';
import { RolUsuario } from '@/types';
import { SellerPhoto } from '@/components/shared/SellerPhoto';

const ROLES: Array<{
  rol: RolUsuario;
  titulo: string;
  descripcion: string;
  empleadoId: string;
  acento: string;
}> = [
  {
    rol: 'admin',
    titulo: 'Dueño / Administrador',
    descripcion: 'Todo el negocio: sucursales, equipo, reportes y ventas globales.',
    empleadoId: 'emp-1',
    acento: 'hover:border-red-400 hover:shadow-red-500/10',
  },
  {
    rol: 'gerente',
    titulo: 'Gerente de sucursal',
    descripcion: 'Stock, ventas, clientes y agenda de su propia sucursal.',
    empleadoId: 'emp-2',
    acento: 'hover:border-amber-400 hover:shadow-amber-500/10',
  },
  {
    rol: 'vendedor',
    titulo: 'Vendedor',
    descripcion: 'Sus propios leads, clientes, ventas y comisiones.',
    empleadoId: 'emp-4',
    acento: 'hover:border-sky-400 hover:shadow-sky-500/10',
  },
];

export default function AdminLoginPage() {
  const router = useRouter();
  const { loginComoRol } = useDemoStore();
  const [emailInput, setEmailInput] = useState('martin@automotoresdemo.com.ar');
  const [passInput, setPassInput] = useState('demo1234');

  const accederConRol = (rol: RolUsuario) => {
    loginComoRol(rol);
    router.push('/admin');
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (emailInput.includes('valeria') || emailInput.includes('diego')) {
      accederConRol('gerente');
    } else if (emailInput.includes('lucas') || emailInput.includes('camila')) {
      accederConRol('vendedor');
    } else {
      accederConRol('admin');
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-slate-950">
      {/* Panel de marca */}
      <div className="relative hidden lg:flex lg:col-span-5 flex-col justify-between overflow-hidden p-12 text-white">
        <div className="pointer-events-none absolute -top-32 -left-32 h-[28rem] w-[28rem] rounded-full bg-red-600/30 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 right-0 h-96 w-96 rounded-full bg-sky-500/10 blur-3xl" />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)',
            backgroundSize: '44px 44px',
          }}
        />

        <div className="relative flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-red-500 to-red-700 shadow-lg shadow-red-900/50">
            <Car className="h-6 w-6" />
          </span>
          <span className="font-display text-2xl font-bold tracking-wide">{CONFIG_CONCESIONARIA.nombre}</span>
        </div>

        <div className="relative space-y-8">
          <div className="space-y-4">
            <span className="eyebrow !text-red-400">Sistema de gestión</span>
            <h1 className="font-display text-5xl font-bold leading-[1.05] tracking-tight">
              Todas tus sucursales,
              <br />
              <span className="text-red-500">en un solo lugar.</span>
            </h1>
            <p className="text-base text-slate-300 max-w-md leading-relaxed">
              Stock, vendedores, clientes y ventas conectados con tu sitio web. Cada persona del equipo ve
              solo lo que le corresponde.
            </p>
          </div>

          <ul className="space-y-4 text-sm text-slate-200">
            {[
              { icon: Building2, texto: 'Control de stock y traslados entre sucursales' },
              { icon: Kanban, texto: 'Seguimiento de cada posible cliente hasta la venta' },
              { icon: BarChart3, texto: 'Reportes de ventas y comisiones en un clic' },
            ].map(({ icon: Icon, texto }) => (
              <li key={texto} className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-red-400">
                  <Icon className="h-4.5 w-4.5" />
                </span>
                {texto}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-slate-500">
          Demostración interactiva · los datos son de ejemplo y se guardan solo en este navegador.
        </p>
      </div>

      {/* Panel de acceso */}
      <div className="lg:col-span-7 bg-[#F6F7F9] flex flex-col p-6 sm:p-12">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-slate-900 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Volver al sitio web
          </Link>
          <span className="lg:hidden font-display text-lg font-bold">{CONFIG_CONCESIONARIA.nombre}</span>
        </div>

        <div className="flex-1 flex items-center">
          <div className="w-full max-w-xl mx-auto space-y-8 fade-up">
            <div>
              <span className="eyebrow">Acceso de demostración</span>
              <h2 className="font-display text-4xl font-bold tracking-tight text-slate-900 mt-1">
                ¿Con qué rol querés entrar?
              </h2>
              <p className="text-sm text-slate-500 mt-2">
                Cada rol cambia el menú, los permisos y los datos que se muestran.
              </p>
            </div>

            <div className="space-y-3">
              {ROLES.map((item) => {
                const emp = EMPLEADOS_SEED.find((e) => e.id === item.empleadoId) || EMPLEADOS_SEED[0];
                return (
                  <button
                    key={item.rol}
                    type="button"
                    onClick={() => accederConRol(item.rol)}
                    className={`group w-full text-left card p-4 flex items-center gap-4 transition-all hover:-translate-y-0.5 hover:shadow-xl ${item.acento}`}
                  >
                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl">
                      <SellerPhoto empleado={emp} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-display text-xl font-bold text-slate-900 leading-tight">
                        {item.titulo}
                      </p>
                      <p className="text-xs font-semibold text-slate-500 mt-0.5">{emp.nombre}</p>
                      <p className="text-xs text-slate-500 mt-1 leading-relaxed">{item.descripcion}</p>
                    </div>
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500 transition-colors group-hover:bg-red-600 group-hover:text-white">
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  </button>
                );
              })}
            </div>

            <details className="group card p-4">
              <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-semibold text-slate-700">
                <span className="inline-flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-red-600" />
                  Ingresar con correo y contraseña
                </span>
                <span className="text-xs text-slate-400 group-open:hidden">Mostrar</span>
              </summary>
              <form onSubmit={handleFormSubmit} className="mt-4 space-y-3.5">
                <div>
                  <label htmlFor="login-email" className="label">
                    Correo electrónico
                  </label>
                  <div className="relative">
                    <Mail className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="login-email"
                      type="email"
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      className="field w-full pl-10"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="login-pass" className="label">
                    Contraseña
                  </label>
                  <div className="relative">
                    <Lock className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="login-pass"
                      type="password"
                      value={passInput}
                      onChange={(e) => setPassInput(e.target.value)}
                      className="field w-full pl-10"
                    />
                  </div>
                </div>
                <button type="submit" className="btn btn-primary w-full">
                  Entrar al sistema
                </button>
              </form>
            </details>
          </div>
        </div>
      </div>
    </div>
  );
}
