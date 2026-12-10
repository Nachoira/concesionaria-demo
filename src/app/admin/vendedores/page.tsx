'use client';

import React from 'react';
import { useDemoStore } from '@/context/DemoStoreContext';
import { formatPrecio, normalizarEnEquivalenteArs } from '@/utils/formatters';

export default function AdminVendedoresPage() {
  const { vendedoresVisiblesAdmin, sucursales, ventas } = useDemoStore();

  const etiquetaRol: Record<string, string> = {
    admin: 'Dueño / Administrador',
    gerente: 'Gerente de sucursal',
    vendedor: 'Vendedor',
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold uppercase text-slate-900">
          Vendedores y equipo
        </h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Sucursal asignada, rol, ventas registradas y comisiones acumuladas
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 uppercase">
                <th className="py-3 px-4">Integrante</th>
                <th className="py-3 px-3">Rol</th>
                <th className="py-3 px-3">Sucursal</th>
                <th className="py-3 px-3">Ventas</th>
                <th className="py-3 px-3 text-right">Volumen (ARS eq.)</th>
                <th className="py-3 px-4 text-right">Comisión (ARS eq.)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {vendedoresVisiblesAdmin.map((emp) => {
                const suc = sucursales.find((s) => s.id === emp.sucursalId);
                const vtasEmp = ventas.filter((v) => v.vendedorId === emp.id);
                const volumenArs = vtasEmp.reduce(
                  (acc, v) => acc + normalizarEnEquivalenteArs(v.precioFinal, v.moneda),
                  0
                );
                const comisionArs = vtasEmp.reduce(
                  (acc, v) => acc + normalizarEnEquivalenteArs(v.comisionVendedor, v.moneda),
                  0
                );

                return (
                  <tr key={emp.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-4">
                      <p className="font-bold text-slate-900">{emp.nombre}</p>
                      <p className="text-[11px] text-slate-500">
                        {emp.email} · {emp.telefono}
                      </p>
                    </td>
                    <td className="py-3.5 px-3">
                      <span className="rounded-md bg-slate-100 px-2 py-1 font-semibold text-slate-800">
                        {etiquetaRol[emp.rol] || emp.rol}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 text-slate-700">
                      {suc?.nombre.replace('Sucursal ', '') || '-'}
                    </td>
                    <td className="py-3.5 px-3 font-semibold text-slate-900">{vtasEmp.length}</td>
                    <td className="py-3.5 px-3 text-right font-bold text-slate-900">
                      {formatPrecio(volumenArs, 'ARS')}
                    </td>
                    <td className="py-3.5 px-4 text-right font-bold text-emerald-700">
                      {formatPrecio(comisionArs, 'ARS')}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
