export type RolUsuario = 'admin' | 'gerente' | 'vendedor';

export type TipoVehiculo = 'SUV' | 'Sedán' | 'Hatchback' | 'Pick-up' | 'Utilitario';

export type CondicionVehiculo = 'Nuevo' | 'Usado';

export type Moneda = 'ARS' | 'USD';

export type Combustible = 'Nafta' | 'Diésel' | 'Híbrido' | 'GNC';

export type Transmision = 'Manual' | 'Automática';

export type EstadoVehiculo = 'disponible' | 'reservado' | 'vendido';

export type OrigenLead = 'Web' | 'WhatsApp' | 'Instagram' | 'Local';

export type EtapaLead =
  | 'Nuevo'
  | 'Contactado'
  | 'Visita/Test drive'
  | 'Negociación'
  | 'Cerrado ganado'
  | 'Perdido';

export type FormaPago = 'Contado' | 'Financiado' | 'Permuta + Efectivo';

export type EstadoVenta = 'Completada' | 'Pendiente entrega';

export type TipoCita = 'Test drive' | 'Visita salón' | 'Tasación usado';

export type EstadoCita = 'Pendiente' | 'Realizada' | 'Cancelada';

export interface Sucursal {
  id: string;
  nombre: string;
  ciudad: string;
  direccion: string;
  telefono: string;
  whatsapp: string;
  horarios: string;
  gerenteId: string;
}

export interface Empleado {
  id: string;
  nombre: string;
  email: string;
  telefono: string;
  rol: RolUsuario;
  sucursalId: string;
  porcentajeComision: number;
  activo: boolean;
  /** Foto del empleado (ej. '/equipo/lucas.jpg' dentro de /public). Si falta, se muestra un retrato ilustrado. */
  foto?: string;
}

export interface Vehiculo {
  id: string;
  marca: string;
  modelo: string;
  version: string;
  anio: number;
  tipo: TipoVehiculo;
  condicion: CondicionVehiculo;
  precio: number;
  moneda: Moneda;
  kilometraje: number;
  combustible: Combustible;
  transmision: Transmision;
  color: string;
  colorHex: string;
  sucursalId: string;
  estado: EstadoVehiculo;
  publicado: boolean;
  destacado: boolean;
  descripcion: string;
  equipamiento: string[];
  fechaIngreso: string;
  /** Reemplazar por URLs de fotos reales (ej. Cloudinary/ImageKit/S3) al pasar a producción */
  fotos?: string[];
}

export interface Cliente {
  id: string;
  nombre: string;
  dni: string;
  telefono: string;
  email: string;
  ciudad: string;
  sucursalId: string;
  vehiculoInteresId?: string;
  notas: string;
  fechaAlta: string;
}

export interface Lead {
  id: string;
  nombre: string;
  telefono: string;
  email: string;
  origen: OrigenLead;
  etapa: EtapaLead;
  vehiculoId?: string;
  sucursalId: string;
  vendedorId: string;
  notas: string;
  proximaAccion: string;
  fechaCreacion: string;
}

export interface Venta {
  id: string;
  fecha: string;
  vehiculoId: string;
  clienteId: string;
  vendedorId: string;
  sucursalId: string;
  precioFinal: number;
  moneda: Moneda;
  formaPago: FormaPago;
  comisionVendedor: number;
  estado: EstadoVenta;
  notas: string;
}

export interface CitaAgenda {
  id: string;
  fecha: string;
  hora: string;
  tipo: TipoCita;
  clienteNombre: string;
  telefono: string;
  vehiculoId?: string;
  sucursalId: string;
  vendedorId: string;
  estado: EstadoCita;
  notas: string;
}
