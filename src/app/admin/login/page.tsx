'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Shield, Briefcase, UserCheck, Car, ArrowLeft, Lock } from 'lucide-react';
import { useDemoStore } from '@/context/DemoStoreContext';
import { CONFIG_CONCESIONARIA } from '@/data/config';
import { RolUsuario } from '@/types';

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
    <div className="min-h-screen bg-slate-950 text-white flex flex-col justify-between p-4 sm:p-8">
      <div className="mx-auto w-full max-w-4xl flex items-center justify-between">
        <Link href="/" className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white">
          <ArrowLeft className="h-4 w-4" />
          Volver a la landing pública
        </Link>
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-red-600">
            <Car className="h-4 w-4 text-white" />
          </span>
          <span className="font-display text-lg font-extrabold uppercase">
            {CONFIG_CONCESIONARIA.nombre}
          </span>
        </div>
      </div>

      <div className="mx-auto w-full max-w-4xl my-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Accesos rápidos por rol */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-800 bg-slate-900 p-6 sm:p-8 space-y-5">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-red-500">
              Acceso rápido de prueba
            </span>
            <h1 className="font-display text-3xl font-extrabold uppercase mt-1">
              Elegí un rol para probar el sistema
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Cada rol adapta el menú, los permisos y la información visible según su alcance.
            </p>
          </div>

          <div className="space-y-3">
            <button
              type="button"
              onClick={() => accederConRol('admin')}
              className="w-full text-left rounded-xl border border-slate-700 bg-slate-950/80 hover:border-red-500 p-4 transition-colors flex items-start gap-3.5"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-600/20 text-red-400 shrink-0">
                <Shield className="h-5 w-5" />
              </span>
              <div>
                <p className="font-bold text-sm text-white">1) Dueño / Administrador</p>
                <p className="text-xs text-slate-400 mt-0.5">
                  Ve todo el negocio, todas las sucursales, reportes globales, equipo y configuraciones.
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => accederConRol('gerente')}
              className="w-full text-left rounded-xl border border-slate-700 bg-slate-950/80 hover:border-amber-400 p-4 transition-colors flex items-start gap-3.5"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500/20 text-amber-300 shrink-0">
                <Briefcase className="h-5 w-5" />
              </span>
              <div>
                <p className="font-bold text-sm text-white">2) Gerente de sucursal (Concepción)</p>
                <p className="text-xs text-slate-400 mt-0.5">
                  Gestiona el stock, leads, ventas, clientes y agenda de su sucursal asignada.
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => accederConRol('vendedor')}
              className="w-full text-left rounded-xl border border-slate-700 bg-slate-950/80 hover:border-emerald-400 p-4 transition-colors flex items-start gap-3.5"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-300 shrink-0">
                <UserCheck className="h-5 w-5" />
              </span>
              <div>
                <p className="font-bold text-sm text-white">3) Vendedor (Lucas Juárez)</p>
                <p className="text-xs text-slate-400 mt-0.5">
                  Ve sus propios leads, clientes, ventas y comisiones asignadas.
                </p>
              </div>
            </button>
          </div>
        </div>

        {/* Formulario simulado */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-800 bg-slate-900 p-6 sm:p-8 flex flex-col justify-center">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 mb-4">
            <Lock className="h-4 w-4 text-red-500" />
            Ingreso simulado (sin validación real)
          </div>
          <form onSubmit={handleFormSubmit} className="space-y-4">
            <div>
              <label htmlFor="login-email" className="block text-xs font-semibold text-slate-300 mb-1">
                Correo electrónico
              </label>
              <input
                id="login-email"
                type="email"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
              />
            </div>

            <div>
              <label htmlFor="login-pass" className="block text-xs font-semibold text-slate-300 mb-1">
                Contraseña
              </label>
              <input
                id="login-pass"
                type="password"
                value={passInput}
                onChange={(e) => setPassInput(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-lg bg-red-600 hover:bg-red-700 px-4 py-2.5 text-sm font-bold text-white transition-colors"
            >
              Entrar al sistema
            </button>
          </form>
        </div>
      </div>

      <p className="text-center text-xs text-slate-500">
        {CONFIG_CONCESIONARIA.nombre} · Entorno de demostración interactiva
      </p>
    </div>
  );
}
