'use client';

import React, { Suspense, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  SlidersHorizontal,
  RotateCcw,
  ArrowLeft,
  CarFront,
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

function CatalogoContent() {
  const searchParams = useSearchParams();
  const { vehiculos, sucursales } = useDemoStore();

  const [marcaFiltro, setMarcaFiltro] = useState(searchParams.get('marca') || '');
  const [modeloFiltro, setModeloFiltro] = useState(searchParams.get('modelo') || '');
  const [tipoFiltro, setTipoFiltro] = useState<string>(searchParams.get('tipo') || '');
  const [condicionFiltro, setCondicionFiltro] = useState<'' | CondicionVehiculo>(
    (searchParams.get('condicion') as '' | CondicionVehiculo) || ''
  );
  const [anioMin, setAnioMin] = useState(searchParams.get('anio') || '');
  const [precioMaxArs, setPrecioMaxArs] = useState(searchParams.get('precioMax') || '');
  const [kmMax, setKmMax] = useState(searchParams.get('kmMax') || '');
  const [combustibleFiltro, setCombustibleFiltro] = useState<string>(searchParams.get('combustible') || '');
  const [transmisionFiltro, setTransmisionFiltro] = useState<string>(searchParams.get('transmision') || '');
  const [sucursalFiltro, setSucursalFiltro] = useState<string>(searchParams.get('sucursal') || '');
  const [orden, setOrden] = useState<OrdenCatalogo>('recientes');
  const [pagina, setPagina] = useState(1);
  const porPagina = 9;

  useEffect(() => {
    setMarcaFiltro(searchParams.get('marca') || '');
    setModeloFiltro(searchParams.get('modelo') || '');
    setTipoFiltro(searchParams.get('tipo') || '');
    setCondicionFiltro((searchParams.get('condicion') as '' | CondicionVehiculo) || '');
    setAnioMin(searchParams.get('anio') || '');
    setPrecioMaxArs(searchParams.get('precioMax') || '');
    setKmMax(searchParams.get('kmMax') || '');
    setCombustibleFiltro(searchParams.get('combustible') || '');
    setTransmisionFiltro(searchParams.get('transmision') || '');
    setSucursalFiltro(searchParams.get('sucursal') || '');
    setPagina(1);
  }, [searchParams]);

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

  const limpiarFiltros = () => {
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

  return (
    <div className="bg-[#F8FAFC] min-h-screen">
      {/* Encabezado de sección separada */}
      <div className="bg-slate-950 text-white border-b border-slate-800">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-2">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Volver a la presentación
              </Link>
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-600/20 border border-red-500/30 text-red-400">
                  <CarFront className="h-5 w-5" />
                </span>
                <div>
                  <h1 className="font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight">
                    Catálogo de Vehículos
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-400">
                    Unidades 0KM y usados seleccionados disponibles en nuestras 3 sucursales
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setCondicionFiltro('');
                  setPagina(1);
                }}
                className={`rounded-lg px-3.5 py-2 text-xs font-bold transition-colors ${
                  condicionFiltro === ''
                    ? 'bg-red-600 text-white'
                    : 'bg-slate-900 text-slate-300 border border-slate-700 hover:bg-slate-800'
                }`}
              >
                Todos ({catalogoPublico.length})
              </button>
              <button
                type="button"
                onClick={() => {
                  setCondicionFiltro('Nuevo');
                  setPagina(1);
                }}
                className={`rounded-lg px-3.5 py-2 text-xs font-bold transition-colors ${
                  condicionFiltro === 'Nuevo'
                    ? 'bg-red-600 text-white'
                    : 'bg-slate-900 text-slate-300 border border-slate-700 hover:bg-slate-800'
                }`}
              >
                0KM ({catalogoPublico.filter((v) => v.condicion === 'Nuevo').length})
              </button>
              <button
                type="button"
                onClick={() => {
                  setCondicionFiltro('Usado');
                  setPagina(1);
                }}
                className={`rounded-lg px-3.5 py-2 text-xs font-bold transition-colors ${
                  condicionFiltro === 'Usado'
                    ? 'bg-red-600 text-white'
                    : 'bg-slate-900 text-slate-300 border border-slate-700 hover:bg-slate-800'
                }`}
              >
                Usados ({catalogoPublico.filter((v) => v.condicion === 'Usado').length})
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Cuerpo del catálogo */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200">
          <p className="text-sm font-semibold text-slate-700">
            Mostrando <span className="text-red-600 font-bold">{vehiculosFiltrados.length}</span>{' '}
            {vehiculosFiltrados.length === 1 ? 'unidad disponible' : 'unidades disponibles'}
          </p>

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

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Panel de filtros */}
          <aside className="lg:col-span-3 rounded-2xl border border-slate-200 bg-white p-5 space-y-4 shadow-sm">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <SlidersHorizontal className="h-4 w-4 text-red-600" />
              <h2 className="font-display text-base font-bold uppercase text-slate-900">
                Filtros avanzados
              </h2>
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
              <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center space-y-3">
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
              <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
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
      </div>
    </div>
  );
}

export default function CatalogoPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-16 text-center text-sm text-slate-500">
          Cargando catálogo de vehículos...
        </div>
      }
    >
      <CatalogoContent />
    </Suspense>
  );
}
