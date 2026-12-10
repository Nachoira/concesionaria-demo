import { Moneda } from '@/types';
import { CONFIG_CONCESIONARIA } from '@/data/config';

export function formatPrecio(precio: number, moneda: Moneda): string {
  const entero = Math.round(precio).toLocaleString('es-AR');
  return moneda === 'USD' ? `USD ${entero}` : `$ ${entero}`;
}

export function formatKm(km: number): string {
  if (km <= 0) return '0 km (0KM)';
  return `${Math.round(km).toLocaleString('es-AR')} km`;
}

export function formatFecha(fechaIso: string): string {
  if (!fechaIso) return '-';
  const parts = fechaIso.split('-');
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }
  return fechaIso;
}

export function normalizarEnEquivalenteArs(precio: number, moneda: Moneda): number {
  return moneda === 'USD' ? precio * CONFIG_CONCESIONARIA.cotizacionUsdReferencia : precio;
}

export function buildWhatsAppUrl(telefono: string, mensaje: string): string {
  const limpio = telefono.replace(/[^0-9]/g, '');
  const base = limpio.length >= 10 ? limpio : CONFIG_CONCESIONARIA.whatsappPrincipal;
  return `https://wa.me/${base}?text=${encodeURIComponent(mensaje)}`;
}
