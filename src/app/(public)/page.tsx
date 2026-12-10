'use client';

import React, { useMemo, useState } from 'react';
import {
  Search,
  SlidersHorizontal,
  RotateCcw,
  MapPin,
  Phone,
  Clock,
  CheckCircle2,
  CarFront,
  ArrowRight,
  Send,
} from 'lucide-react';
import { useDemoStore } from '@/context/DemoStoreContext';
import { CONFIG_CONCESIONARIA } from '@/data/config';
import { TipoVehiculo, CondicionVehiculo, Combustible, Transmision } from '@/types';
import { VehicleCard } from '@/components/public/VehicleCard';
import { Pagination } from '@/components/ui/Pagination';

type OrdenCatalogo = 'recientes' | 'precio-asc' | 'precio-desc' | 'anio-desc' | 'km-asc';

const TIPOS: TipoVehiculo[] = ['SUV', 'Sedán', 'Hatchback', 'Pick-up', 'Utilitario'];
const COMBUSTIBLES: Combustible[] = ['Nafta', 'Diésel', 'Híbrido', 'GNC'];
const TRANSMISIONES: Transmision[] = ['Manual', 'Automática'];

export default function LandingPage() {
  const { vehiculos, sucursales, agregarLead } = useDemoStore();

  // Buscador rápido del hero
  const [heroMarca, setHeroMarca] = useState('');
  const [heroTipo, setHeroTipo] = useState('');
  const [heroRangoPrecio, setHeroRangoPrecio] = useState('');

  // Filtros completos del catálogo
  const [marcaFiltro, setMarcaFiltro] = useState('');
  const [modeloFiltro, setModeloFiltro] = useState('');
  const [tipoFiltro, setTipoFiltro] = useState<string>('');
  const [condicionFiltro, setCondicionFiltro] = useState<'' | CondicionVehiculo>('');
  const [anioMin, setAnioMin] = useState('');
  const [precioMaxArs, setPrecioMaxArs] = useState('');
  const [kmMax, setKmMax] = useState('');
  const [combustibleFiltro, setCombustibleFiltro] = useState<string>('');
  const [transmisionFiltro, setTransmisionFiltro] = useState<string>('');
  const [sucursalFiltro, setSucursalFiltro] = useState<string>('');
  const [orden, setOrden] = useState<OrdenCatalogo>('recientes');
  const [pagina, setPagina] = useState(1);
  const porPagina = 9;

  // Formulario "Vendé tu auto / Tomamos tu usado"
  const [usadoNombre, setUsadoNombre] = useState('');
  const [usadoTelefono, setUsadoTelefono] = useState('');
  const [usadoEmail, setUsadoEmail] = useState('');
  const [usadoAuto, setUsadoAuto] = useState('');
  const [usadoKm, setUsadoKm] = useState('');
  const [usadoSucursal, setUsadoSucursal] = useState(sucursales[0]?.id || 'suc-concepcion');
  const [usadoEnviado, setUsadoEnviado] = useState(false);

  const catalogoPublico = useMemo(
    () => vehiculos.filter((v) => v.publicado && v.estado !== 'vendido'),
    [vehiculos]
  );

  const marcasDisponibles = useMemo(
    () => Array.from(new Set(catalogoPublico.map((v) => v.marca))).sort(),
    [catalogoPublico]
  );

  const modelosDisponibles = useMemo(() => {
    const base = marcaFiltro
      ? catalogoPublico.filter((v) => v.marca === marcaFiltro)
      : catalogoPublico;
    return Array.from(new Set(base.map((v) => v.modelo))).sort();
  }, [catalogoPublico, marcaFiltro]);

  const vehiculosFiltrados = useMemo(() => {
    const list = catalogoPublico.filter((v) => {
      if (marcaFiltro && v.marca !== marcaFiltro) return false;
      if (modeloFiltro && !v.modelo.toLowerCase().includes(modeloFiltro.toLowerCase())) return false;
      if (tipoFiltro && v.tipo !== tipoFiltro) return false;
      if (condicionFiltro && v.condicion !== condicionFiltro) return false;
      if (anioMin && v.anio < Number(anioMin)) return false;
      if (kmMax && v.kilometraje > Number(kmMax)) return false;
      if (combustibleFiltro && v.combustible !== combustibleFiltro) return false;
      if (transmisionFiltro && v.transmision !== transmisionFiltro) return false;
      if (sucursalFiltro && v.sucursalId !== sucursalFiltro) return false;

      if (precioMaxArs) {
        const maxVal = Number(precioMaxArs);
        const equivArs =
          v.moneda === 'USD' ? v.precio * CONFIG_CONCESIONARIA.cotizacionUsdReferencia : v.precio;
        if (equivArs > maxVal) return false;
      }

      return true;
    });

    const sorted = [...list];
    sorted.sort((a, b) => {
      const eqA = a.moneda === 'USD' ? a.precio * CONFIG_CONCESIONARIA.cotizacionUsdReferencia : a.precio;
      const eqB = b.moneda === 'USD' ? b.precio * CONFIG_CONCESIONARIA.cotizacionUsdReferencia : b.precio;
      if (orden === 'precio-asc') return eqA - eqB;
      if (orden === 'precio-desc') return eqB - eqA;
      if (orden === 'anio-desc') return b.anio - a.anio;
      if (orden === 'km-asc') return a.kilometraje - b.kilometraje;
      return b.fechaIngreso.localeCompare(a.fechaIngreso);
    });

    return sorted;
  }, [
    catalogoPublico,
    marcaFiltro,
    modeloFiltro,
    tipoFiltro,
    condicionFiltro,
    anioMin,
    precioMaxArs,
    kmMax,
    combustibleFiltro,
    transmisionFiltro,
    sucursalFiltro,
    orden,
  ]);

  const totalPaginas = Math.max(1, Math.ceil(vehiculosFiltrados.length / porPagina));
  const vehiculosPagina = vehiculosFiltrados.slice((pagina - 1) * porPagina, pagina * porPagina);

  const aplicarBusquedaHero = (e: React.FormEvent) => {
    e.preventDefault();
    setMarcaFiltro(heroMarca);
    setModeloFiltro('');
    setTipoFiltro(heroTipo);
    setPrecioMaxArs(heroRangoPrecio);
    setPagina(1);
    const el = document.getElementById('catalogo');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  const limpiarFiltros = () => {
    setHeroMarca('');
    setHeroTipo('');
    setHeroRangoPrecio('');
    setMarcaFiltro('');
    setModeloFiltro('');
    setTipoFiltro('');
    setCondicionFiltro('');
    setAnioMin('');
    setPrecioMaxArs('');
    setKmMax('');
    setCombustibleFiltro('');
    setTransmisionFiltro('');
    setSucursalFiltro('');
    setOrden('recientes');
    setPagina(1);
  };

  const handleEnviarUsado = (e: React.FormEvent) => {
    e.preventDefault();
    if (!usadoNombre.trim() || !usadoTelefono.trim() || !usadoAuto.trim()) return;

    agregarLead({
      nombre: usadoNombre,
      telefono: usadoTelefono,
      email: usadoEmail || 'sin-correo@automotoresdemo.com.ar',
      origen: 'Web',
      sucursalId: usadoSucursal,
      notas: `Solicitud de tasación / permuta de usado: ${usadoAuto} (${usadoKm ? `${usadoKm} km` : 'km a confirmar'}).`,
      proximaAccion: 'Cotizar usado y ofrecer opciones de toma/permuta',
    });

    setUsadoEnviado(true);
    setUsadoNombre('');
    setUsadoTelefono('');
    setUsadoEmail('');
    setUsadoAuto('');
    setUsadoKm('');
  };

  return (
    <div>
      {/* HERO */}
      <section className="bg-slate-950 text-white border-b border-slate-800">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 rounded-full bg-red-600/15 border border-red-500/30 px-3.5 py-1 text-xs font-semibold text-red-400">
                <CarFront className="h-3.5 w-3.5" />
                Concepción · Aguilares · Monteros
              </div>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold uppercase tracking-tight leading-[1.02]">
                Tu próximo auto, <span className="text-red-500">0KM o usado</span> con respaldo real
              </h1>
              <p className="text-base text-slate-300 max-w-2xl leading-relaxed">
                {CONFIG_CONCESIONARIA.tagline}. Tomamos tu usado al mejor valor de plaza y coordinamos test drive en la sucursal que elijas.
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <a
                  href="#catalogo"
                  className="inline-flex items-center gap-2 rounded-lg bg-red-600 hover:bg-red-700 px-5 py-3 text-sm font-bold text-white transition-colors"
                >
                  Explorar {catalogoPublico.length} vehículos
                  <ArrowRight className="h-4 w-4" />
                </a>
                <a
                  href="#vende-tu-auto"
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 px-5 py-3 text-sm font-semibold text-white transition-colors"
                >
                  Cotizar mi usado
                </a>
              </div>
            </div>

            {/* Buscador rápido */}
            <form
              onSubmit={aplicarBusquedaHero}
              className="lg:col-span-5 rounded-2xl border border-slate-800 bg-slate-900 p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold uppercase tracking-wide text-white">
                  Búsqueda rápida
                </h2>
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
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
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
                    Tipo de vehículo
                  </label>
                  <select
                    id="hero-tipo"
                    value={heroTipo}
                    onChange={(e) => setHeroTipo(e.target.value)}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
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
                    Presupuesto máx. (ARS)
                  </label>
                  <select
                    id="hero-precio"
                    value={heroRangoPrecio}
                    onChange={(e) => setHeroRangoPrecio(e.target.value)}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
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
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 hover:bg-red-700 px-4 py-3 text-sm font-bold text-white transition-colors"
              >
                <Search className="h-4 w-4" />
                Buscar en catálogo
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* CATÁLOGO + FILTROS */}
      <section id="catalogo" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-red-600">
              Stock actualizado
            </span>
            <h2 className="font-display text-3xl font-extrabold uppercase text-slate-900">
              Catálogo de vehículos
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              {vehiculosFiltrados.length} {vehiculosFiltrados.length === 1 ? 'unidad encontrada' : 'unidades encontradas'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <label htmlFor="orden-catalogo" className="text-xs font-semibold text-slate-600">
              Ordenar por:
            </label>
            <select
              id="orden-catalogo"
              value={orden}
              onChange={(e) => {
                setOrden(e.target.value as OrdenCatalogo);
                setPagina(1);
              }}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800"
            >
              <option value="recientes">Más recientes</option>
              <option value="precio-asc">Menor precio</option>
              <option value="precio-desc">Mayor precio</option>
              <option value="anio-desc">Año más nuevo</option>
              <option value="km-asc">Menor kilometraje</option>
            </select>

            <button
              type="button"
              onClick={limpiarFiltros}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Limpiar
            </button>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Panel de filtros */}
          <aside className="lg:col-span-3 rounded-xl border border-slate-200 bg-white p-5 space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <SlidersHorizontal className="h-4 w-4 text-red-600" />
              <h3 className="font-display text-base font-bold uppercase text-slate-900">
                Filtros avanzados
              </h3>
            </div>

            <div>
              <label htmlFor="f-condicion" className="block text-xs font-semibold text-slate-700 mb-1">
                Condición
              </label>
              <select
                id="f-condicion"
                value={condicionFiltro}
                onChange={(e) => {
                  setCondicionFiltro(e.target.value as '' | CondicionVehiculo);
                  setPagina(1);
                }}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-800"
              >
                <option value="">Nuevo y Usado</option>
                <option value="Nuevo">0KM / Nuevo</option>
                <option value="Usado">Usado</option>
              </select>
            </div>

            <div>
              <label htmlFor="f-marca" className="block text-xs font-semibold text-slate-700 mb-1">
                Marca
              </label>
              <select
                id="f-marca"
                value={marcaFiltro}
                onChange={(e) => {
                  setMarcaFiltro(e.target.value);
                  setModeloFiltro('');
                  setPagina(1);
                }}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-800"
              >
                <option value="">Todas</option>
                {marcasDisponibles.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="f-modelo" className="block text-xs font-semibold text-slate-700 mb-1">
                Modelo
              </label>
              <input
                id="f-modelo"
                list="modelos-list"
                value={modeloFiltro}
                onChange={(e) => {
                  setModeloFiltro(e.target.value);
                  setPagina(1);
                }}
                placeholder="Ej: Hilux, Cronos, Ranger..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-800"
              />
              <datalist id="modelos-list">
                {modelosDisponibles.map((mod) => (
                  <option key={mod} value={mod} />
                ))}
              </datalist>
            </div>

            <div>
              <label htmlFor="f-tipo" className="block text-xs font-semibold text-slate-700 mb-1">
                Tipo de carrocería
              </label>
              <select
                id="f-tipo"
                value={tipoFiltro}
                onChange={(e) => {
                  setTipoFiltro(e.target.value);
                  setPagina(1);
                }}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-800"
              >
                <option value="">Todos</option>
                {TIPOS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="f-sucursal" className="block text-xs font-semibold text-slate-700 mb-1">
                Sucursal
              </label>
              <select
                id="f-sucursal"
                value={sucursalFiltro}
                onChange={(e) => {
                  setSucursalFiltro(e.target.value);
                  setPagina(1);
                }}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-800"
              >
                <option value="">Todas las sucursales</option>
                {sucursales.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nombre.replace('Sucursal ', '')}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label htmlFor="f-anio" className="block text-xs font-semibold text-slate-700 mb-1">
                  Año desde
                </label>
                <input
                  id="f-anio"
                  type="number"
                  min={2010}
                  max={2027}
                  value={anioMin}
                  onChange={(e) => {
                    setAnioMin(e.target.value);
                    setPagina(1);
                  }}
                  placeholder="2022"
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-xs text-slate-800"
                />
              </div>
              <div>
                <label htmlFor="f-km" className="block text-xs font-semibold text-slate-700 mb-1">
                  KM máx.
                </label>
                <input
                  id="f-km"
                  type="number"
                  min={0}
                  step={5000}
                  value={kmMax}
                  onChange={(e) => {
                    setKmMax(e.target.value);
                    setPagina(1);
                  }}
                  placeholder="60000"
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-xs text-slate-800"
                />
              </div>
            </div>

            <div>
              <label htmlFor="f-precio" className="block text-xs font-semibold text-slate-700 mb-1">
                Precio máx. equivalente (ARS)
              </label>
              <input
                id="f-precio"
                type="number"
                min={0}
                step={1000000}
                value={precioMaxArs}
                onChange={(e) => {
                  setPrecioMaxArs(e.target.value);
                  setPagina(1);
                }}
                placeholder="Ej: 30000000"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-800"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label htmlFor="f-comb" className="block text-xs font-semibold text-slate-700 mb-1">
                  Combustible
                </label>
                <select
                  id="f-comb"
                  value={combustibleFiltro}
                  onChange={(e) => {
                    setCombustibleFiltro(e.target.value);
                    setPagina(1);
                  }}
                  className="w-full rounded-lg border border-slate-300 px-2 py-2 text-xs text-slate-800"
                >
                  <option value="">Todos</option>
                  {COMBUSTIBLES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="f-trans" className="block text-xs font-semibold text-slate-700 mb-1">
                  Caja
                </label>
                <select
                  id="f-trans"
                  value={transmisionFiltro}
                  onChange={(e) => {
                    setTransmisionFiltro(e.target.value);
                    setPagina(1);
                  }}
                  className="w-full rounded-lg border border-slate-300 px-2 py-2 text-xs text-slate-800"
                >
                  <option value="">Todas</option>
                  {TRANSMISIONES.map((tr) => (
                    <option key={tr} value={tr}>
                      {tr}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </aside>

          {/* Grilla de resultados */}
          <div className="lg:col-span-9">
            {vehiculosPagina.length === 0 ? (
              <div className="rounded-xl border border-slate-200 bg-white p-10 text-center space-y-3">
                <p className="font-display text-xl font-bold text-slate-900">
                  No encontramos vehículos con esos filtros
                </p>
                <p className="text-sm text-slate-500 max-w-md mx-auto">
                  Probá ampliar el rango de precio, kilometraje o restablecer los filtros para ver todo el stock disponible.
                </p>
                <button
                  type="button"
                  onClick={limpiarFiltros}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 hover:bg-red-700 px-4 py-2 text-xs font-semibold text-white"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Restablecer filtros
                </button>
              </div>
            ) : (
              <div className="rounded-xl border border-slate-200 bg-slate-50/50 overflow-hidden">
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 p-4 sm:p-5">
                  {vehiculosPagina.map((veh) => (
                    <VehicleCard
                      key={veh.id}
                      vehiculo={veh}
                      sucursal={sucursales.find((s) => s.id === veh.sucursalId)}
                    />
                  ))}
                </div>
                <Pagination
                  page={pagina}
                  totalPages={totalPaginas}
                  totalItems={vehiculosFiltrados.length}
                  pageSize={porPagina}
                  onPageChange={setPagina}
                />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* SUCURSALES */}
      <section id="sucursales" className="bg-white border-y border-slate-200 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-8">
            <span className="text-xs font-bold uppercase tracking-wider text-red-600">
              Presencia regional
            </span>
            <h2 className="font-display text-3xl font-extrabold uppercase text-slate-900">
              Nuestras sucursales
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Visitá cualquiera de nuestras sedes para ver las unidades en persona, realizar un test drive o tasar tu vehículo.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {sucursales.map((suc) => {
              const stockSucursal = catalogoPublico.filter((v) => v.sucursalId === suc.id).length;
              return (
                <div
                  key={suc.id}
                  className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-6 flex flex-col justify-between gap-5"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-xl font-bold text-slate-900">
                        {suc.nombre}
                      </h3>
                      <span className="rounded-md bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-white">
                        {stockSucursal} en stock
                      </span>
                    </div>

                    <p className="flex items-start gap-2 text-sm text-slate-600">
                      <MapPin className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
                      <span>
                        {suc.direccion} · <strong>{suc.ciudad}</strong>
                      </span>
                    </p>

                    <p className="flex items-center gap-2 text-sm text-slate-600">
                      <Phone className="h-4 w-4 text-red-600 shrink-0" />
                      <span>{suc.telefono}</span>
                    </p>

                    <p className="flex items-start gap-2 text-xs text-slate-500">
                      <Clock className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
                      <span>{suc.horarios}</span>
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setSucursalFiltro(suc.id);
                      setPagina(1);
                      document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="w-full rounded-lg border border-slate-300 bg-white hover:bg-slate-900 hover:text-white hover:border-slate-900 px-4 py-2 text-xs font-bold text-slate-800 transition-colors"
                  >
                    Ver autos en esta sucursal
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* VENDÉ TU AUTO / TOMAMOS TU USADO */}
      <section id="vende-tu-auto" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-6 bg-slate-900 text-white p-8 sm:p-10 flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <span className="inline-block rounded-md bg-red-600 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider">
                Llave contra llave
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold uppercase leading-tight">
                Vendé tu auto o entregalo como parte de pago
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                Tomamos usados seleccionados al instante para que subas a un 0KM o a otro usado sin vueltas. Dejanos los datos de tu vehículo y un asesor te contacta.
              </p>
            </div>
            <ul className="space-y-2.5 text-xs text-slate-300">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                Cotización transparente y gestión de transferencia
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                Posibilidad de financiar la diferencia en cuotas
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                Carga directa como posible cliente en el sistema de gestión
              </li>
            </ul>
          </div>

          <div className="lg:col-span-6 p-8 sm:p-10">
            {usadoEnviado ? (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-3 py-6">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                  <CheckCircle2 className="h-6 w-6" />
                </span>
                <h3 className="font-display text-2xl font-bold text-slate-900">
                  ¡Solicitud recibida!
                </h3>
                <p className="text-sm text-slate-600 max-w-sm">
                  Registramos tu consulta como nuevo lead en el panel de gestión para que un asesor te contacte.
                </p>
                <button
                  type="button"
                  onClick={() => setUsadoEnviado(false)}
                  className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                >
                  Cotizar otro vehículo
                </button>
              </div>
            ) : (
              <form onSubmit={handleEnviarUsado} className="space-y-4">
                <h3 className="font-display text-xl font-bold uppercase text-slate-900">
                  Datos de tu vehículo y contacto
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label htmlFor="u-nombre" className="block text-xs font-semibold text-slate-700 mb-1">
                      Nombre y apellido *
                    </label>
                    <input
                      id="u-nombre"
                      required
                      value={usadoNombre}
                      onChange={(e) => setUsadoNombre(e.target.value)}
                      placeholder="Ej: Marcos Bulacio"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="u-tel" className="block text-xs font-semibold text-slate-700 mb-1">
                      Teléfono / WhatsApp *
                    </label>
                    <input
                      id="u-tel"
                      required
                      value={usadoTelefono}
                      onChange={(e) => setUsadoTelefono(e.target.value)}
                      placeholder="Ej: 3865-451200"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label htmlFor="u-auto" className="block text-xs font-semibold text-slate-700 mb-1">
                      Marca, modelo y año *
                    </label>
                    <input
                      id="u-auto"
                      required
                      value={usadoAuto}
                      onChange={(e) => setUsadoAuto(e.target.value)}
                      placeholder="Ej: VW Gol Trend 2019"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="u-km" className="block text-xs font-semibold text-slate-700 mb-1">
                      Kilometraje aprox.
                    </label>
                    <input
                      id="u-km"
                      type="number"
                      min={0}
                      value={usadoKm}
                      onChange={(e) => setUsadoKm(e.target.value)}
                      placeholder="Ej: 75000"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label htmlFor="u-email" className="block text-xs font-semibold text-slate-700 mb-1">
                      Email
                    </label>
                    <input
                      id="u-email"
                      type="email"
                      value={usadoEmail}
                      onChange={(e) => setUsadoEmail(e.target.value)}
                      placeholder="correo@ejemplo.com"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="u-suc" className="block text-xs font-semibold text-slate-700 mb-1">
                      Sucursal de preferencia
                    </label>
                    <select
                      id="u-suc"
                      value={usadoSucursal}
                      onChange={(e) => setUsadoSucursal(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    >
                      {sucursales.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.nombre}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 hover:bg-red-700 px-4 py-3 text-sm font-bold text-white transition-colors"
                >
                  <Send className="h-4 w-4" />
                  Solicitar cotización
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
