'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Search,
  CarFront,
  ArrowRight,
  BadgeDollarSign,
  Building2,
  ShieldCheck,
  MessageCircle,
  Phone,
  MapPin,
  Sparkles,
  CheckCircle2,
  Users,
} from 'lucide-react';
import { useDemoStore } from '@/context/DemoStoreContext';
import { CONFIG_CONCESIONARIA } from '@/data/config';
import { TipoVehiculo } from '@/types';
import { CarPlaceholder } from '@/components/shared/CarPlaceholder';
import { SellerAvatar } from '@/components/public/SellerAvatar';
import { buildWhatsAppUrl } from '@/utils/formatters';

const TIPOS: TipoVehiculo[] = ['SUV', 'Sedán', 'Hatchback', 'Pick-up', 'Utilitario'];

export default function LandingPage() {
  const router = useRouter();
  const { vehiculos, sucursales, empleados } = useDemoStore();

  const [heroMarca, setHeroMarca] = useState('');
  const [heroTipo, setHeroTipo] = useState('');
  const [heroRangoPrecio, setHeroRangoPrecio] = useState('');

  const catalogoPublico = useMemo(
    () => vehiculos.filter((v) => v.publicado && v.estado !== 'vendido'),
    [vehiculos]
  );

  const marcasDisponibles = useMemo(
    () => Array.from(new Set(catalogoPublico.map((v) => v.marca))).sort(),
    [catalogoPublico]
  );

  const equipoComercial = useMemo(
    () =>
      empleados.filter(
        (e) => e.activo && (e.rol === 'vendedor' || e.rol === 'gerente')
      ),
    [empleados]
  );

  const vehiculoDestacadoHero = useMemo(
    () => catalogoPublico.find((v) => v.destacado) || catalogoPublico[0],
    [catalogoPublico]
  );

  const handleBuscarEnCatalogo = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (heroMarca) params.set('marca', heroMarca);
    if (heroTipo) params.set('tipo', heroTipo);
    if (heroRangoPrecio) params.set('precioMax', heroRangoPrecio);
    const qs = params.toString();
    router.push(qs ? `/catalogo?${qs}` : '/catalogo');
  };

  return (
    <div className="bg-[#F8FAFC]">
      {/* 1. HERO DE PRESENTACIÓN MODERNO */}
      <section className="relative overflow-hidden bg-slate-950 text-white border-b border-slate-800">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 right-0 h-[440px] w-[440px] rounded-full bg-red-600/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-1/4 h-[300px] w-[300px] rounded-full bg-slate-800/40 blur-3xl"
        />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Columna izquierda: Presentación y botones principales */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full bg-red-600/15 border border-red-500/30 px-3.5 py-1.5 text-xs font-semibold text-red-400">
                <Sparkles className="h-3.5 w-3.5" />
                Concesionaria Oficial Multimarca · Tucumán
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold uppercase tracking-tight leading-[1.03]">
                Elegí tu próximo <span className="text-red-500">0KM o usado</span> con respaldo total
              </h1>

              <p className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
                {CONFIG_CONCESIONARIA.tagline}. Explorá nuestro catálogo separado por categoría, cotizá tu usado al instante o hablá directo con nuestros asesores.
              </p>

              {/* Botones principales de acceso a secciones separadas */}
              <div className="flex flex-wrap gap-3 pt-1">
                <Link
                  href="/catalogo"
                  className="inline-flex items-center gap-2 rounded-xl bg-red-600 hover:bg-red-700 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-red-600/25 transition-all"
                >
                  <CarFront className="h-4 w-4" />
                  Ver catálogo ({catalogoPublico.length} vehículos)
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <Link
                  href="/vende-tu-auto"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/90 hover:bg-slate-800 px-5 py-3.5 text-sm font-semibold text-white transition-colors"
                >
                  <BadgeDollarSign className="h-4 w-4 text-red-500" />
                  Cotizar mi usado
                </Link>

                <Link
                  href="/sucursales"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-950/70 hover:bg-slate-900 px-5 py-3.5 text-sm font-semibold text-slate-200 transition-colors"
                >
                  <Building2 className="h-4 w-4 text-slate-400" />
                  Sucursales
                </Link>
              </div>

              {/* Indicadores de confianza */}
              <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-800/80 max-w-xl">
                <div>
                  <p className="font-display text-2xl sm:text-3xl font-extrabold text-white">
                    +{catalogoPublico.length}
                  </p>
                  <p className="text-xs text-slate-400">Unidades en stock</p>
                </div>
                <div>
                  <p className="font-display text-2xl sm:text-3xl font-extrabold text-white">3</p>
                  <p className="text-xs text-slate-400">Sucursales en el sur</p>
                </div>
                <div>
                  <p className="font-display text-2xl sm:text-3xl font-extrabold text-white">100%</p>
                  <p className="text-xs text-slate-400">Documentación verificada</p>
                </div>
              </div>
            </div>

            {/* Columna derecha: Tarjeta visual + Buscador que abre /catalogo */}
            <div className="lg:col-span-5 space-y-4">
              {vehiculoDestacadoHero && (
                <div className="rounded-2xl border border-slate-800 bg-slate-900/80 overflow-hidden">
                  <CarPlaceholder
                    tipo={vehiculoDestacadoHero.tipo}
                    colorHex={vehiculoDestacadoHero.colorHex}
                    marca={vehiculoDestacadoHero.marca}
                    modelo={vehiculoDestacadoHero.modelo}
                    vista="lateral"
                    className="h-44 w-full"
                  />
                </div>
              )}

              <form
                onSubmit={handleBuscarEnCatalogo}
                className="rounded-2xl border border-slate-800 bg-slate-900/95 p-6 space-y-4 shadow-xl"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-display text-lg font-bold uppercase tracking-wide text-white">
                      Buscador directo al catálogo
                    </h2>
                    <p className="text-[11px] text-slate-400">
                      Filtrá y abrí la sección de vehículos disponibles
                    </p>
                  </div>
                  <Search className="h-4 w-4 text-red-500" />
                </div>

                <div>
                  <label htmlFor="hero-marca" className="block text-xs font-semibold text-slate-300 mb-1">
                    Marca
                  </label>
                  <select
                    id="hero-marca"
                    value={heroMarca}
                    onChange={(e) => setHeroMarca(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
                  >
                    <option value="">Todas las marcas</option>
                    {marcasDisponibles.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="hero-tipo" className="block text-xs font-semibold text-slate-300 mb-1">
                      Carrocería
                    </label>
                    <select
                      id="hero-tipo"
                      value={heroTipo}
                      onChange={(e) => setHeroTipo(e.target.value)}
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
                    >
                      <option value="">Todos los tipos</option>
                      {TIPOS.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="hero-precio" className="block text-xs font-semibold text-slate-300 mb-1">
                      Presupuesto máx.
                    </label>
                    <select
                      id="hero-precio"
                      value={heroRangoPrecio}
                      onChange={(e) => setHeroRangoPrecio(e.target.value)}
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
                    >
                      <option value="">Sin tope</option>
                      <option value="22000000">Hasta $ 22.000.000</option>
                      <option value="28000000">Hasta $ 28.000.000</option>
                      <option value="35000000">Hasta $ 35.000.000</option>
                      <option value="50000000">Hasta $ 50.000.000</option>
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 hover:bg-red-700 px-4 py-3 text-sm font-bold text-white transition-colors"
                >
                  <Search className="h-4 w-4" />
                  Ir al catálogo con estos filtros
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* 2. ACCESOS DIRECTOS POR SECCIÓN (BOTONES / TARJETAS DE NAVEGACIÓN SEPARADA) */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-red-600">
              Explorá por sección
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold uppercase text-slate-900">
              ¿Qué estás buscando hoy?
            </h2>
          </div>
          <p className="text-sm text-slate-500 max-w-md">
            Ingresá directamente al módulo que necesites sin scrollear toda la página.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* Botón / Card 1: Catálogo Completo */}
          <Link
            href="/catalogo"
            className="group rounded-2xl border border-slate-200 bg-white hover:border-red-500 p-6 flex flex-col justify-between gap-6 shadow-sm hover:shadow-md transition-all"
          >
            <div className="space-y-3">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600 group-hover:bg-red-600 group-hover:text-white transition-colors">
                <CarFront className="h-6 w-6" />
              </span>
              <h3 className="font-display text-xl font-extrabold uppercase text-slate-900">
                Catálogo de Vehículos
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Filtrá por marca, modelo, año, combustible, transmisión y sucursal. Incluye unidades 0KM y usados peritados.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-red-600 group-hover:translate-x-1 transition-transform">
              Abrir catálogo ({catalogoPublico.length})
              <ArrowRight className="h-4 w-4" />
            </span>
          </Link>

          {/* Botón / Card 2: Tomamos tu usado */}
          <Link
            href="/vende-tu-auto"
            className="group rounded-2xl border border-slate-200 bg-white hover:border-slate-900 p-6 flex flex-col justify-between gap-6 shadow-sm hover:shadow-md transition-all"
          >
            <div className="space-y-3">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-900 group-hover:bg-slate-900 group-hover:text-white transition-colors">
                <BadgeDollarSign className="h-6 w-6" />
              </span>
              <h3 className="font-display text-xl font-extrabold uppercase text-slate-900">
                Tomamos tu Usado
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Cotizá tu vehículo actual para entregarlo como parte de pago llave contra llave o venderlo al contado.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900 group-hover:translate-x-1 transition-transform">
              Solicitar tasación
              <ArrowRight className="h-4 w-4" />
            </span>
          </Link>

          {/* Botón / Card 3: Nuestras Sucursales */}
          <Link
            href="/sucursales"
            className="group rounded-2xl border border-slate-200 bg-white hover:border-slate-900 p-6 flex flex-col justify-between gap-6 shadow-sm hover:shadow-md transition-all"
          >
            <div className="space-y-3">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-900 group-hover:bg-slate-900 group-hover:text-white transition-colors">
                <Building2 className="h-6 w-6" />
              </span>
              <h3 className="font-display text-xl font-extrabold uppercase text-slate-900">
                Nuestras Sucursales
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Conocé direcciones, horarios de atención y stock disponible en Concepción, Aguilares y Monteros.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900 group-hover:translate-x-1 transition-transform">
              Ver 3 sedes
              <ArrowRight className="h-4 w-4" />
            </span>
          </Link>

          {/* Botón / Card 4: Demo Sistema Gestión */}
          <Link
            href="/admin"
            className="group rounded-2xl border border-slate-800 bg-slate-950 hover:bg-slate-900 p-6 flex flex-col justify-between gap-6 text-white shadow-sm hover:shadow-md transition-all"
          >
            <div className="space-y-3">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-red-600/20 border border-red-500/30 text-red-400">
                <ShieldCheck className="h-6 w-6" />
              </span>
              <h3 className="font-display text-xl font-extrabold uppercase text-white">
                Sistema de Gestión
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Probá el panel interno de la concesionaria: CRM de leads, stock, agenda de test drives, ventas y comisiones.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-red-400 group-hover:translate-x-1 transition-transform">
              Entrar a la demo CRM
              <ArrowRight className="h-4 w-4" />
            </span>
          </Link>
        </div>

        {/* Accesos rápidos por categoría directo al catálogo */}
        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Acceso rápido por carrocería
            </p>
            <p className="text-sm font-semibold text-slate-800">
              Entrá directo al catálogo filtrado según el tipo de vehículo que necesitás
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {TIPOS.map((tipo) => {
              const count = catalogoPublico.filter((v) => v.tipo === tipo).length;
              return (
                <Link
                  key={tipo}
                  href={`/catalogo?tipo=${encodeURIComponent(tipo)}`}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-red-600 hover:text-white hover:border-red-600 px-3.5 py-2 text-xs font-bold text-slate-800 transition-colors"
                >
                  {tipo}
                  <span className="rounded-md bg-white/80 text-slate-700 px-1.5 py-0.5 text-[10px]">
                    {count}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. NUESTRO EQUIPO DE VENDEDORES CON FOTO */}
      <section id="equipo" className="bg-white border-y border-slate-200 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-red-600">
                <Users className="h-4 w-4" />
                Atención personalizada
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold uppercase text-slate-900">
                Conocé a nuestros vendedores
              </h2>
              <p className="text-sm text-slate-500 max-w-2xl">
                Cada operación cuenta con asesoramiento directo de nuestro equipo comercial en Concepción, Aguilares y Monteros.
              </p>
            </div>

            <Link
              href="/catalogo"
              className="inline-flex items-center gap-2 self-start md:self-auto rounded-xl bg-slate-900 hover:bg-red-600 px-4 py-2.5 text-xs font-bold text-white transition-colors"
            >
              Ver autos disponibles
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {equipoComercial.map((vendedor) => {
              const sucursal = sucursales.find((s) => s.id === vendedor.sucursalId);
              const telefonoLimpio = `549${vendedor.telefono.replace(/[^0-9]/g, '')}`;
              const waHref = buildWhatsAppUrl(
                telefonoLimpio,
                `Hola ${vendedor.nombre}, te contacto desde la web de ${CONFIG_CONCESIONARIA.nombre} para consultar por un vehículo.`
              );

              return (
                <article
                  key={vendedor.id}
                  className="group rounded-2xl border border-slate-200 bg-[#F8FAFC] hover:bg-white hover:border-slate-300 overflow-hidden flex flex-col justify-between shadow-sm hover:shadow-md transition-all"
                >
                  <div>
                    {/* Foto del vendedor */}
                    <div className="relative h-56 w-full bg-slate-900 overflow-hidden">
                      <SellerAvatar
                        nombre={vendedor.nombre}
                        fotoUrl={vendedor.fotoUrl}
                        className="h-full w-full text-3xl group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-slate-950/85 via-slate-950/35 to-transparent" />
                      <span className="absolute top-3 left-3 rounded-lg bg-slate-950/85 backdrop-blur-sm border border-white/10 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-white">
                        {vendedor.rol === 'gerente' ? 'Gerente Comercial' : 'Asesor de Ventas'}
                      </span>
                      {sucursal && (
                        <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 text-xs font-semibold text-white">
                          <MapPin className="h-3.5 w-3.5 text-red-500 shrink-0" />
                          {sucursal.nombre.replace('Sucursal ', '')}
                        </span>
                      )}
                    </div>

                    {/* Datos del vendedor */}
                    <div className="p-5 space-y-2">
                      <h3 className="font-display text-xl font-extrabold text-slate-900">
                        {vendedor.nombre}
                      </h3>
                      <p className="text-xs font-medium text-slate-600">
                        {vendedor.especialidad || 'Asesoramiento integral 0KM y Usados'}
                      </p>
                      <p className="flex items-center gap-1.5 text-xs text-slate-500 pt-1">
                        <Phone className="h-3.5 w-3.5 text-red-600 shrink-0" />
                        {vendedor.telefono}
                      </p>
                    </div>
                  </div>

                  <div className="px-5 pb-5 pt-2 flex items-center gap-2">
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-3 py-2.5 text-xs font-bold text-white transition-colors"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      Contactar
                    </a>
                    {sucursal && (
                      <Link
                        href={`/catalogo?sucursal=${sucursal.id}`}
                        className="rounded-xl border border-slate-300 bg-white hover:bg-slate-900 hover:text-white hover:border-slate-900 px-3 py-2.5 text-xs font-bold text-slate-800 transition-colors"
                      >
                        Ver stock
                      </Link>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. CIERRE COMPACTO CON GARANTÍAS Y LLAMADO A LA ACCIÓN */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <div className="rounded-3xl bg-slate-900 text-white p-8 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="space-y-3 max-w-2xl">
            <span className="inline-block rounded-md bg-red-600 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider">
              Financiación y permutas
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold uppercase leading-tight">
              ¿Listo para conocer tu próximo vehículo?
            </h2>
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-slate-300 pt-1">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                Peritaje mecánico de 120 puntos
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                Créditos prendarios en cuotas fijas
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                Gestoría y transferencia inmediata
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              href="/catalogo"
              className="inline-flex items-center gap-2 rounded-xl bg-red-600 hover:bg-red-700 px-6 py-3.5 text-sm font-bold text-white transition-colors"
            >
              Explorar catálogo
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/vende-tu-auto"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 px-5 py-3.5 text-sm font-semibold text-white transition-colors"
            >
              Entregar mi usado
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
