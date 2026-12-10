'use client';

import React, { useState } from 'react';

interface SellerAvatarProps {
  nombre: string;
  fotoUrl?: string;
  className?: string;
}

export function SellerAvatar({ nombre, fotoUrl, className = 'h-24 w-24' }: SellerAvatarProps) {
  const [imgError, setImgError] = useState(false);

  const iniciales = nombre
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');

  if (fotoUrl && !imgError) {
    return (
      <img
        src={fotoUrl}
        alt={`Foto de ${nombre}`}
        onError={() => setImgError(true)}
        className={`object-cover object-top ${className}`}
        loading="lazy"
      />
    );
  }

  return (
    <div
      aria-label={nombre}
      className={`flex items-center justify-center bg-gradient-to-br from-slate-800 to-slate-950 text-white font-display font-extrabold tracking-wider select-none ${className}`}
    >
      {iniciales || 'AD'}
    </div>
  );
}
