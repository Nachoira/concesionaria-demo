import React from 'react';

interface SellerPhotoProps {
  empleado: { id: string; nombre: string; foto?: string; fotoUrl?: string };
  className?: string;
  /** 'retrato' ocupa todo el ancho (tarjetas); 'avatar' es circular y chico */
  variante?: 'retrato' | 'avatar';
}

const PIELES = ['#F1C9A5', '#E0AC83', '#C68B62', '#F6D7BC', '#A86F4B'];
const PELOS = ['#1F2937', '#3B2A20', '#6B4423', '#111827', '#8B5E3C', '#2B1B12'];
const REMERAS = ['#0F172A', '#1E3A5F', '#7F1D1D', '#14532D', '#3F3F46', '#312E81'];
const FONDOS: Array<[string, string]> = [
  ['#FEE2E2', '#FCA5A5'],
  ['#E0F2FE', '#7DD3FC'],
  ['#ECFCCB', '#BEF264'],
  ['#EDE9FE', '#C4B5FD'],
  ['#FEF3C7', '#FCD34D'],
  ['#E2E8F0', '#94A3B8'],
];

function hash(texto: string): number {
  let h = 0;
  for (let i = 0; i < texto.length; i++) {
    h = (h * 31 + texto.charCodeAt(i)) >>> 0;
  }
  return h;
}

function esFemenino(nombre: string): boolean {
  const primero = nombre.trim().split(' ')[0].toLowerCase();
  return primero.endsWith('a') && !['luca', 'matías'].includes(primero);
}

export function iniciales(nombre: string): string {
  const partes = nombre.trim().split(/\s+/);
  return `${partes[0]?.[0] ?? ''}${partes[partes.length - 1]?.[0] ?? ''}`.toUpperCase();
}

/**
 * Foto del integrante del equipo. Si el empleado tiene `fotoUrl` o `foto` (URL o ruta en /public) se muestra esa imagen;
 * si no, se dibuja un retrato ilustrado (SVG) para que la demo se vea completa sin imágenes externas.
 */
export function SellerPhoto({ empleado, className = 'h-full w-full', variante = 'retrato' }: SellerPhotoProps) {
  const redondo = variante === 'avatar' ? 'rounded-full' : '';

  const fotoReal = empleado.fotoUrl || empleado.foto;

  if (fotoReal) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={fotoReal}
        alt={empleado.nombre}
        className={`${className} ${redondo} object-cover object-top`}
      />
    );
  }

  const h = hash(empleado.id + empleado.nombre);
  const fem = esFemenino(empleado.nombre);
  const piel = PIELES[h % PIELES.length];
  const pelo = PELOS[(h >>> 3) % PELOS.length];
  const remera = REMERAS[(h >>> 5) % REMERAS.length];
  const [fondoA, fondoB] = FONDOS[(h >>> 7) % FONDOS.length];
  const gid = `bg-${empleado.id}`;

  return (
    <svg
      viewBox="0 0 200 240"
      className={`${className} ${redondo}`}
      role="img"
      aria-label={`Retrato ilustrado de ${empleado.nombre}`}
      preserveAspectRatio={variante === 'avatar' ? 'xMidYMid slice' : 'xMidYMin slice'}
    >
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={fondoA} />
          <stop offset="1" stopColor={fondoB} />
        </linearGradient>
      </defs>
      <rect width="200" height="240" fill={`url(#${gid})`} />
      <circle cx="160" cy="40" r="46" fill="#fff" opacity="0.28" />

      {fem && (
        <path d="M54 100 C48 38 152 38 146 100 L154 176 C140 190 60 190 46 176 Z" fill={pelo} />
      )}

      {/* torso */}
      <path d="M14 240 C16 192 58 174 100 174 C142 174 184 192 186 240 Z" fill={remera} />
      <path d="M82 174 L100 204 L118 174 Z" fill="#F8FAFC" />
      {!fem && <path d="M96 190 L100 232 L104 190 Z" fill="#DC2626" opacity="0.9" />}

      {/* cuello */}
      <rect x="88" y="140" width="24" height="40" rx="11" fill={piel} />
      <rect x="88" y="150" width="24" height="12" rx="6" fill="#000" opacity="0.08" />

      {/* orejas */}
      <ellipse cx="62" cy="108" rx="6" ry="9" fill={piel} />
      <ellipse cx="138" cy="108" rx="6" ry="9" fill={piel} />

      {/* cabeza */}
      <ellipse cx="100" cy="104" rx="38" ry="44" fill={piel} />

      {/* pelo superior */}
      {fem ? (
        <path d="M58 106 C50 44 150 44 142 106 C132 82 116 70 100 68 C84 72 68 84 58 106 Z" fill={pelo} />
      ) : (
        <path d="M60 100 C54 52 146 52 140 100 C134 84 120 74 100 74 C80 74 66 84 60 100 Z" fill={pelo} />
      )}

      {/* rostro */}
      <circle cx="86" cy="108" r="3.2" fill="#1E293B" />
      <circle cx="114" cy="108" r="3.2" fill="#1E293B" />
      <path d="M79 98 Q86 94 93 98" stroke={pelo} strokeWidth="2.6" fill="none" strokeLinecap="round" />
      <path d="M107 98 Q114 94 121 98" stroke={pelo} strokeWidth="2.6" fill="none" strokeLinecap="round" />
      <path d="M100 112 L97 124 Q100 126 103 124 Z" fill="#000" opacity="0.1" />
      <path d="M88 130 Q100 141 112 130" stroke="#7C2D12" strokeWidth="3" fill="none" strokeLinecap="round" />
    </svg>
  );
}
