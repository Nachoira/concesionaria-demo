export interface ConfigConcesionaria {
  nombre: string;
  tagline: string;
  dominio: string;
  emailContacto: string;
  telefonoPrincipal: string;
  whatsappPrincipal: string; // Formato internacional sin '+' ni espacios, ej: 5493865000000
  cotizacionUsdReferencia: number; // Referencia interna en ARS para consolidar reportes
  colores: {
    primario: string;
    secundario: string;
    acento: string;
    fondoClaro: string;
  };
  redes: {
    instagram: string;
    facebook: string;
  };
}

export const CONFIG_CONCESIONARIA: ConfigConcesionaria = {
  nombre: 'Automotores Demo',
  tagline: '0KM y Usados Seleccionados · Financiación y Permutas en el NOA',
  dominio: 'automotoresdemo.com.ar',
  emailContacto: 'contacto@automotoresdemo.com.ar',
  telefonoPrincipal: '+54 9 3865 42-8910',
  whatsappPrincipal: '5493865428910',
  cotizacionUsdReferencia: 1180,
  colores: {
    primario: '#0F172A',
    secundario: '#1E293B',
    acento: '#DC2626',
    fondoClaro: '#F8FAFC',
  },
  redes: {
    instagram: '@automotoresdemo.tuc',
    facebook: 'Automotores Demo Oficial',
  },
};
