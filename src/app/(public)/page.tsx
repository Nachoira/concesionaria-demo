'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Search,
  ArrowRight,
  CarFront,
  MapPin,
  RefreshCw,
  MessageCircle,
  ShieldCheck,
  BadgeCheck,
  Handshake,
  Clock,
  Phone,
  Star,
} from 'lucide-react';
import { useDemoStore } from '@/context/DemoStoreContext';
import { CONFIG_CONCESIONARIA } from '@/data/config';
import { TipoVehiculo } from '@/types';
import { VehicleCard } from '@/components/public/VehicleCard';
import { CarPlaceholder } from '@/components/shared/CarPlaceholder';
import { SellerPhoto } from '@/components/shared/SellerPhoto';
import { formatPrecio } from '@/utils/formatters';

const TIPOS: TipoVehiculo[] = ['SUV', 'Sedán', 'Hatchback', 'Pick-up', 'Utilitario'];

function whatsappEmpleado(telefono: string, mensaje: string): string {
  const digitos = telefono.replace(/\D/g, '').replace(/^0+/, '');
  return `https://wa.me/549${digitos}?text=${encodeURIComponent(mensaje)}`;
}

export default function LandingPage() {
  const router = useRouter();
  const { vehiculos, sucursales, empleados } = useDemoStore();

  const [marca, setMarca] = useState('');
  const [tipo, setTipo] = useState('');
  const [precio, setPrecio] = useState('');

  const catalogoPublico = useMemo(
    () => vehiculos.filter((v) => v.publicado && v.estado !== 'vendido'),
    [vehiculos]
  );
  const marcas = useMemo(
    () => Array.from(new Set(catalogoPublico.map((v) => v.marca))).sort(),
    [catalogoPublico]
  );
  const destacados = useMemo(() => {
    const marcados = catalogoPublico.filter((v) => v.destacado);
    const base = marcados.length >= 3 ? marcados : catalogoPublico;
    return base.slice(0, 3);
  }, [catalogoPublico]);
  const vehiculoHero = destacados[0];

  const equipo = useMemo(
    () =>
      empleados
        .filter((e) => e.activo && (e.rol === 'vendedor' || e.rol === 'gerente'))
        .sort((a, b) => (a.rol === b.rol ? 0 : a.rol === 'gerente' ? -1 : 1)),
    [empleados]
  );

  const buscar = (e: React.FormEvent) => {
    e.preventDefault();
    const qs = new URLSearchParams();
    if (marca) qs.set('marca', marca);
    if (tipo) qs.set('tipo', tipo);
    if (precio) qs.set('precio', precio);
    router.push(`/catalogo${qs.toString() ? `?${qs.toString()}` : ''}`);
  };

  const portales = [
    {
      href: '/catalogo',
      icon: CarFront,
      titulo: 'Catálogo',
      texto: `${catalogoPublico.length} unidades 0KM y usadas`,
      acento: 'from-red-600 to-red-500',
    },
    {
      href: '/sucursales',
      icon: MapPin,
      titulo: 'Sucursales',
      texto: `${sucursales.length} sedes en el NOA`,
      acento: 'from-slate-800 to-slate-700',
    },
    {
      href: '/vende-tu-auto',
      icon: RefreshCw,
      titulo: 'Tomamos tu usado',
      texto: 'Cotización sin vueltas',
      acento: 'from-slate-800 to-slate-700',
    },
    {
      href: '/contacto',
      icon: MessageCircle,
      titulo: 'Contacto',
      texto: 'WhatsApp, llamada o mail',
      acento: 'from-slate-800 to-slate-700',
    },
  ];

  return (
    <div>
      {/* HERO */}
      <section className="relative overflow-hidden bg-slate-950 text-white">
        <div className="pointer-events-none absolute -top-48 -right-40 h-[38rem] w-[38rem] rounded-full bg-red-600/30 blur-[110px]" />
        <div className="pointer-events-none absolute -bottom-40 -left-32 h-[28rem] w-[28rem] rounded-full bg-sky-500/10 blur-[110px]" />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.05]"
          style={{
            backgroundImage:
              'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)',
            backgroundSize: '56px 56px',
          }}
        />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-16 pb-36 lg:pt-24 lg:pb-44">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-7 fade-up">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-semibold text-slate-200 backdrop-blur">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                Concepción · Aguilares · Monteros
              </span>
              <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl font-bold leading-[0.98] tracking-tight">
                Tu próximo auto,
                <br />
                <span className="bg-gradient-to-r from-red-500 to-orange-400 bg-clip-text text-transparent">
                  con respaldo real.
                </span>
              </h1>
              <p className="text-lg text-slate-300 max-w-xl leading-relaxed">
                0KM y usados seleccionados, financiación a tu medida y atención personalizada en cada sucursal.
                Tomamos tu usado como parte de pago.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link href="/catalogo" className="btn btn-primary !px-6 !py-3.5 text-base">
                  Ver catálogo
                  <ArrowRight className="h-5 w-5" />
                </Link>
                <Link
                  href="/vende-tu-auto"
                  className="btn !px-6 !py-3.5 text-base border border-white/20 bg-white/5 text-white hover:bg-white/10 backdrop-blur"
                >
                  Cotizar mi usado
                </Link>
              </div>

              <dl className="grid grid-cols-3 gap-6 pt-6 border-t border-white/10 max-w-lg">
                <div>
                  <dt className="text-xs text-slate-400">En stock</dt>
                  <dd className="font-display text-4xl font-bold">{catalogoPublico.length}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-400">Sucursales</dt>
                  <dd className="font-display text-4xl font-bold">{sucursales.length}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-400">Asesores</dt>
                  <dd className="font-display text-4xl font-bold">{equipo.length}</dd>
                </div>
              </dl>
            </div>

            <div className="lg:col-span-6 relative">
              <div className="absolute inset-0 -z-0 rounded-[2.5rem] bg-gradient-to-br from-white/10 to-white/0 border border-white/10 backdrop-blur-sm" />
              {vehiculoHero && (
                <Link
                  href={`/vehiculos/${vehiculoHero.id}`}
                  className="relative block p-8 sm:p-10 group"
                  aria-label={`Ver ${vehiculoHero.marca} ${vehiculoHero.modelo}`}
                >
                  <span className="absolute top-6 left-6 z-10 inline-flex items-center gap-1.5 rounded-full bg-red-600 px-3 py-1 text-xs font-bold">
                    <Star className="h-3.5 w-3.5" />
                    Destacado
                  </span>
                  <div className="animate-floaty">
                    <CarPlaceholder
                      tipo={vehiculoHero.tipo}
                      colorHex={vehiculoHero.colorHex}
                      marca={vehiculoHero.marca}
                      modelo={vehiculoHero.modelo}
                      vista="lateral"
                      sinFondo
                      className="h-64 sm:h-72 w-full"
                    />
                  </div>
                  <div className="flex items-end justify-between gap-4 mt-4">
                    <div>
                      <p className="font-display text-3xl font-bold leading-tight">
                        {vehiculoHero.marca} {vehiculoHero.modelo}
                      </p>
                      <p className="text-sm text-slate-300">
                        {vehiculoHero.version} · {vehiculoHero.anio}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-[11px] uppercase tracking-wider text-slate-400">Desde</p>
                      <p className="font-display text-2xl font-bold">
                        {formatPrecio(vehiculoHero.precio, vehiculoHero.moneda)}
                      </p>
                    </div>
                  </div>
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* BUSCADOR FLOTANTE */}
      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 -mt-24 lg:-mt-28">
        <form
          onSubmit={buscar}
          className="card !rounded-3xl p-5 sm:p-6 grid grid-cols-1 md:grid-cols-4 gap-4 items-end shadow-2xl shadow-slate-900/10"
        >
          <div>
            <label htmlFor="b-marca" className="label">Marca</label>
            <select id="b-marca" value={marca} onChange={(e) => setMarca(e.target.value)} className="field w-full">
              <option value="">Todas las marcas</option>
              {marcas.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="b-tipo" className="label">Tipo de vehículo</label>
            <select id="b-tipo" value={tipo} onChange={(e) => setTipo(e.target.value)} className="field w-full">
              <option value="">Todos los tipos</option>
              {TIPOS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="b-precio" className="label">Presupuesto máximo</label>
            <select id="b-precio" value={precio} onChange={(e) => setPrecio(e.target.value)} className="field w-full">
              <option value="">Sin tope</option>
              <option value="22000000">Hasta $ 22.000.000</option>
              <option value="28000000">Hasta $ 28.000.000</option>
              <option value="35000000">Hasta $ 35.000.000</option>
              <option value="50000000">Hasta $ 50.000.000</option>
            </select>
          </div>
          <button type="submit" className="btn btn-primary !py-3">
            <Search className="h-4 w-4" />
            Buscar
          </button>
        </form>
      </div>

      {/* ACCESOS */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {portales.map(({ href, icon: Icon, titulo, texto, acento }) => (
            <Link
              key={href}
              href={href}
              className="group relative overflow-hidden rounded-3xl bg-white border border-slate-200/80 p-6 transition-all hover:-translate-y-1 hover:shadow-[0_20px_40px_-20px_rgba(15,23,42,0.35)]"
            >
              <span
                className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${acento} text-white shadow-lg`}
              >
                <Icon className="h-6 w-6" />
              </span>
              <p className="font-display text-2xl font-bold text-slate-900 mt-5">{titulo}</p>
              <p className="text-sm text-slate-500 mt-0.5">{texto}</p>
              <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-red-600">
                Entrar
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* DESTACADOS */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="eyebrow">Recién ingresados</span>
            <h2 className="font-display text-4xl font-bold tracking-tight text-slate-900">Unidades destacadas</h2>
          </div>
          <Link href="/catalogo" className="btn btn-secondary btn-sm self-start sm:self-auto">
            Ver todo el catálogo
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {destacados.map((veh) => (
            <VehicleCard key={veh.id} vehiculo={veh} sucursal={sucursales.find((s) => s.id === veh.sucursalId)} />
          ))}
        </div>
      </section>

      {/* CONFIANZA */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            { icon: ShieldCheck, t: 'Unidades peritadas', d: 'Cada vehículo pasa por una revisión mecánica y documental antes de salir a la venta.' },
            { icon: Handshake, t: 'Financiación y permutas', d: 'Planes a medida y toma de tu usado como parte de pago, sin vueltas.' },
            { icon: BadgeCheck, t: 'Gestoría propia', d: 'Nos ocupamos de la transferencia y los trámites para que te lleves el auto tranquilo.' },
          ].map(({ icon: Icon, t, d }) => (
            <div key={t} className="rounded-3xl bg-slate-950 text-white p-7 relative overflow-hidden">
              <div className="pointer-events-none absolute -top-10 -right-10 h-32 w-32 rounded-full bg-red-600/30 blur-2xl" />
              <Icon className="h-8 w-8 text-red-500" />
              <p className="font-display text-2xl font-bold mt-4">{t}</p>
              <p className="text-sm text-slate-300 mt-1.5 leading-relaxed">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* EQUIPO */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-20">
        <div className="max-w-2xl mb-9">
          <span className="eyebrow">Nuestro equipo</span>
          <h2 className="font-display text-4xl font-bold tracking-tight text-slate-900">
            Personas que te acompañan en cada paso
          </h2>
          <p className="text-slate-500 mt-2">
            Escribile directo a tu asesor por WhatsApp y coordiná una visita o un test drive.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {equipo.map((emp) => {
            const suc = sucursales.find((s) => s.id === emp.sucursalId);
            return (
              <article key={emp.id} className="group card card-hover overflow-hidden">
                <div className="relative aspect-[4/5] bg-slate-100 overflow-hidden">
                  <div className="h-full w-full transition-transform duration-500 group-hover:scale-105">
                    <SellerPhoto empleado={emp} />
                  </div>
                  <span className="absolute top-3 left-3 rounded-full bg-white/90 backdrop-blur px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-slate-700">
                    {suc?.nombre.replace('Sucursal ', '')}
                  </span>
                </div>
                <div className="p-4">
                  <p className="font-display text-xl font-bold text-slate-900 leading-tight">{emp.nombre}</p>
                  <p className="text-xs text-slate-500">
                    {emp.rol === 'gerente' ? 'Gerente de sucursal' : 'Asesor comercial'}
                  </p>
                  <a
                    href={whatsappEmpleado(emp.telefono, `Hola ${emp.nombre.split(' ')[0]}, vi tu perfil en ${CONFIG_CONCESIONARIA.nombre} y quiero consultar por un vehículo.`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-secondary btn-sm w-full mt-3 hover:!border-emerald-300 hover:!bg-emerald-50 hover:!text-emerald-700"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Escribir
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* SUCURSALES */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="eyebrow">Presencia regional</span>
            <h2 className="font-display text-4xl font-bold tracking-tight text-slate-900">Visitanos</h2>
          </div>
          <Link href="/sucursales" className="btn btn-secondary btn-sm self-start sm:self-auto">
            Ver sucursales
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {sucursales.map((suc) => (
            <div key={suc.id} className="card p-6 space-y-3">
              <p className="font-display text-2xl font-bold text-slate-900">{suc.nombre.replace('Sucursal ', '')}</p>
              <p className="flex items-start gap-2 text-sm text-slate-600">
                <MapPin className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
                {suc.direccion}, {suc.ciudad}
              </p>
              <p className="flex items-start gap-2 text-sm text-slate-500">
                <Clock className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
                {suc.horarios}
              </p>
              <p className="flex items-center gap-2 text-sm text-slate-500">
                <Phone className="h-4 w-4 text-slate-400 shrink-0" />
                {suc.telefono}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA FINAL */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20">
        <div className="relative overflow-hidden rounded-[2rem] bg-slate-950 px-8 py-14 sm:px-14 text-white">
          <div className="pointer-events-none absolute -right-20 -top-20 h-80 w-80 rounded-full bg-red-600/40 blur-3xl" />
          <div className="relative max-w-2xl">
            <h2 className="font-display text-4xl sm:text-5xl font-bold tracking-tight leading-tight">
              ¿Tenés un usado? Lo tomamos como parte de pago.
            </h2>
            <p className="text-slate-300 mt-3 text-lg">
              Cotizá tu vehículo en minutos y subí a un 0KM o a otro usado sin vueltas.
            </p>
            <div className="flex flex-wrap gap-3 mt-7">
              <Link href="/vende-tu-auto" className="btn btn-primary !px-6 !py-3.5 text-base">
                Cotizar mi usado
                <ArrowRight className="h-5 w-5" />
              </Link>
              <a
                href={`https://wa.me/${CONFIG_CONCESIONARIA.whatsappPrincipal}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn !px-6 !py-3.5 text-base border border-white/20 bg-white/5 text-white hover:bg-white/10"
              >
                <MessageCircle className="h-5 w-5" />
                Hablar por WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
