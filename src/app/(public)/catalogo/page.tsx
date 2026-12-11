'use client';

import React, { Suspense, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { SlidersHorizontal, RotateCcw } from 'lucide-react';
import { useDemoStore } from '@/context/DemoStoreContext';
import { CONFIG_CONCESIONARIA } from '@/data/config';
import { TipoVehiculo, CondicionVehiculo, Combustible, Transmision } from '@/types';
import { VehicleCard } from '@/components/public/VehicleCard';
import { PageBanner } from '@/components/public/PageBanner';
import { Pagination } from '@/components/ui/Pagination';

type OrdenCatalogo = 'recientes' | 'precio-asc' | 'precio-desc' | 'anio-desc' | 'km-asc';

const TIPOS: TipoVehiculo[] = ['SUV', 'Sedán', 'Hatchback', 'Pick-up', 'Utilitario'];
const COMBUSTIBLES: Combustible[] = ['Nafta', 'Diésel', 'Híbrido', 'GNC'];
const TRANSMISIONES: Transmision[] = ['Manual', 'Automática'];

function CatalogoContenido() {
  const { vehiculos, sucursales } = useDemoStore();
  const params = useSearchParams();

  const [marcaFiltro, setMarcaFiltro] = useState(params.get('marca') || '');
  const [modeloFiltro, setModeloFiltro] = useState('');
  const [tipoFiltro, setTipoFiltro] = useState<string>(params.get('tipo') || '');
  const [condicionFiltro, setCondicionFiltro] = useState<'' | CondicionVehiculo>(
    (params.get('condicion') as CondicionVehiculo | null) || ''
  );
  const [anioMin, setAnioMin] = useState('');
  const [precioMaxArs, setPrecioMaxArs] = useState(params.get('precio') || '');
  const [kmMax, setKmMax] = useState('');
  const [combustibleFiltro, setCombustibleFiltro] = useState<string>('');
  const [transmisionFiltro, setTransmisionFiltro] = useState<string>('');
  const [sucursalFiltro, setSucursalFiltro] = useState<string>(params.get('sucursal') || '');
  const [orden, setOrden] = useState<OrdenCatalogo>('recientes');
  const [pagina, setPagina] = useState(1);
  const porPagina = 9;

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
    <div>
      <PageBanner
        eyebrow="Stock disponible"
        title="Catálogo de vehículos"
        subtitle="0KM y usados seleccionados en nuestras tres sucursales. Filtrá por lo que buscás y encontrá tu próximo auto."
      />
      {/* CATÁLOGO + FILTROS */}
      <section id="catalogo" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200">
          <div>
            <p className="font-display text-2xl font-bold text-slate-900">
              {vehiculosFiltrados.length} {vehiculosFiltrados.length === 1 ? 'unidad encontrada' : 'unidades encontradas'}
            </p>
            <p className="text-sm text-slate-500">Stock actualizado en tiempo real desde el sistema de gestión</p>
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
              className="field !py-2 text-xs"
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
              className="btn btn-secondary btn-sm"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Limpiar
            </button>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Panel de filtros */}
          <aside className="lg:col-span-3 card p-5 space-y-4 lg:sticky lg:top-24">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <SlidersHorizontal className="h-4 w-4 text-red-600" />
              <h3 className="font-display text-lg font-bold text-slate-900">
                Filtros avanzados
              </h3>
            </div>

            <div>
              <label htmlFor="f-condicion" className="label">
                Condición
              </label>
              <select
                id="f-condicion"
                value={condicionFiltro}
                onChange={(e) => {
                  setCondicionFiltro(e.target.value as '' | CondicionVehiculo);
                  setPagina(1);
                }}
                className="w-full field !py-2 text-xs text-slate-800"
              >
                <option value="">Nuevo y Usado</option>
                <option value="Nuevo">0KM / Nuevo</option>
                <option value="Usado">Usado</option>
              </select>
            </div>

            <div>
              <label htmlFor="f-marca" className="label">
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
                className="w-full field !py-2 text-xs text-slate-800"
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
              <label htmlFor="f-modelo" className="label">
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
                className="w-full field !py-2 text-xs text-slate-800"
              />
              <datalist id="modelos-list">
                {modelosDisponibles.map((mod) => (
                  <option key={mod} value={mod} />
                ))}
              </datalist>
            </div>

            <div>
              <label htmlFor="f-tipo" className="label">
                Tipo de carrocería
              </label>
              <select
                id="f-tipo"
                value={tipoFiltro}
                onChange={(e) => {
                  setTipoFiltro(e.target.value);
                  setPagina(1);
                }}
                className="w-full field !py-2 text-xs text-slate-800"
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
              <label htmlFor="f-sucursal" className="label">
                Sucursal
              </label>
              <select
                id="f-sucursal"
                value={sucursalFiltro}
                onChange={(e) => {
                  setSucursalFiltro(e.target.value);
                  setPagina(1);
                }}
                className="w-full field !py-2 text-xs text-slate-800"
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
                <label htmlFor="f-anio" className="label">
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
                  className="w-full field !py-2 text-xs text-slate-800"
                />
              </div>
              <div>
                <label htmlFor="f-km" className="label">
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
                  className="w-full field !py-2 text-xs text-slate-800"
                />
              </div>
            </div>

            <div>
              <label htmlFor="f-precio" className="label">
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
                className="w-full field !py-2 text-xs text-slate-800"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label htmlFor="f-comb" className="label">
                  Combustible
                </label>
                <select
                  id="f-comb"
                  value={combustibleFiltro}
                  onChange={(e) => {
                    setCombustibleFiltro(e.target.value);
                    setPagina(1);
                  }}
                  className="w-full field !py-2 text-xs text-slate-800"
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
                <label htmlFor="f-trans" className="label">
                  Caja
                </label>
                <select
                  id="f-trans"
                  value={transmisionFiltro}
                  onChange={(e) => {
                    setTransmisionFiltro(e.target.value);
                    setPagina(1);
                  }}
                  className="w-full field !py-2 text-xs text-slate-800"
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
              <div className="card p-10 text-center space-y-3">
                <p className="font-display text-xl font-bold text-slate-900">
                  No encontramos vehículos con esos filtros
                </p>
                <p className="text-sm text-slate-500 max-w-md mx-auto">
                  Probá ampliar el rango de precio, kilometraje o restablecer los filtros para ver todo el stock disponible.
                </p>
                <button
                  type="button"
                  onClick={limpiarFiltros}
                  className="btn btn-primary btn-sm"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Restablecer filtros
                </button>
              </div>
            ) : (
              <div className="card overflow-hidden">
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

    </div>
  );
}

export default function CatalogoPage() {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" />}>
      <CatalogoContenido />
    </Suspense>
  );
}
