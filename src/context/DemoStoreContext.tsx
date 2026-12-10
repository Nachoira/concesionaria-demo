'use client';

import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import {
  Sucursal,
  Empleado,
  Vehiculo,
  Cliente,
  Lead,
  Venta,
  CitaAgenda,
  RolUsuario,
  EtapaLead,
  EstadoVehiculo,
  FormaPago,
  Moneda,
  EstadoVenta,
  TipoCita,
  EstadoCita,
  OrigenLead,
} from '@/types';
import {
  SUCURSALES_SEED,
  EMPLEADOS_SEED,
  VEHICULOS_SEED,
  CLIENTES_SEED,
  LEADS_SEED,
  VENTAS_SEED,
  AGENDA_SEED,
} from '@/data/seedData';

const STORAGE_KEY = 'automotores_demo_state_v1';
const SESSION_KEY = 'automotores_demo_session_v1';

interface DemoState {
  sucursales: Sucursal[];
  empleados: Empleado[];
  vehiculos: Vehiculo[];
  clientes: Cliente[];
  leads: Lead[];
  ventas: Venta[];
  agenda: CitaAgenda[];
}

interface NuevoLeadInput {
  nombre: string;
  telefono: string;
  email: string;
  origen?: OrigenLead;
  vehiculoId?: string;
  sucursalId: string;
  vendedorId?: string;
  notas: string;
  proximaAccion?: string;
}

interface NuevaVentaInput {
  vehiculoId: string;
  clienteId: string;
  vendedorId: string;
  sucursalId: string;
  precioFinal: number;
  moneda: Moneda;
  formaPago: FormaPago;
  estado?: EstadoVenta;
  notas?: string;
}

interface DemoStoreContextValue extends DemoState {
  hidratado: boolean;
  usuarioActual: Empleado | null;
  loginComoRol: (rol: RolUsuario) => void;
  cerrarSesion: () => void;
  restablecerDemo: () => void;

  // Vehículos
  agregarVehiculo: (data: Omit<Vehiculo, 'id'>) => Vehiculo;
  editarVehiculo: (id: string, patch: Partial<Vehiculo>) => void;
  eliminarVehiculo: (id: string) => void;
  cambiarEstadoVehiculo: (id: string, estado: EstadoVehiculo) => void;
  transferirVehiculo: (id: string, nuevaSucursalId: string) => void;

  // Clientes
  agregarCliente: (data: Omit<Cliente, 'id' | 'fechaAlta'>) => Cliente;
  editarCliente: (id: string, patch: Partial<Cliente>) => void;
  eliminarCliente: (id: string) => void;

  // Leads
  agregarLead: (data: NuevoLeadInput) => Lead;
  editarLead: (id: string, patch: Partial<Lead>) => void;
  moverEtapaLead: (id: string, etapa: EtapaLead) => void;
  eliminarLead: (id: string) => void;

  // Ventas
  registrarVenta: (data: NuevaVentaInput) => Venta;
  actualizarEstadoVenta: (id: string, estado: EstadoVenta) => void;

  // Agenda
  agregarCita: (data: Omit<CitaAgenda, 'id'>) => CitaAgenda;
  actualizarEstadoCita: (id: string, estado: EstadoCita) => void;
  eliminarCita: (id: string) => void;

  // Helpers filtrados por rol
  vehiculosVisiblesAdmin: Vehiculo[];
  clientesVisiblesAdmin: Cliente[];
  leadsVisiblesAdmin: Lead[];
  ventasVisiblesAdmin: Venta[];
  agendaVisibleAdmin: CitaAgenda[];
  vendedoresVisiblesAdmin: Empleado[];
}

const INITIAL_STATE: DemoState = {
  sucursales: SUCURSALES_SEED,
  empleados: EMPLEADOS_SEED,
  vehiculos: VEHICULOS_SEED,
  clientes: CLIENTES_SEED,
  leads: LEADS_SEED,
  ventas: VENTAS_SEED,
  agenda: AGENDA_SEED,
};

const DemoStoreContext = createContext<DemoStoreContextValue | undefined>(undefined);

function generarId(prefijo: string): string {
  return `${prefijo}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function DemoStoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<DemoState>(INITIAL_STATE);
  const [usuarioActual, setUsuarioActual] = useState<Empleado | null>(EMPLEADOS_SEED[0]);
  const [hidratado, setHidratado] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<DemoState>;
        setState({
          sucursales: parsed.sucursales?.length ? parsed.sucursales : SUCURSALES_SEED,
          empleados: parsed.empleados?.length ? parsed.empleados : EMPLEADOS_SEED,
          vehiculos: parsed.vehiculos?.length ? parsed.vehiculos : VEHICULOS_SEED,
          clientes: parsed.clientes?.length ? parsed.clientes : CLIENTES_SEED,
          leads: parsed.leads?.length ? parsed.leads : LEADS_SEED,
          ventas: parsed.ventas?.length ? parsed.ventas : VENTAS_SEED,
          agenda: parsed.agenda?.length ? parsed.agenda : AGENDA_SEED,
        });
      }

      const savedSession = window.localStorage.getItem(SESSION_KEY);
      if (savedSession) {
        const parsedSession = JSON.parse(savedSession) as { empleadoId?: string };
        const found = EMPLEADOS_SEED.find((e) => e.id === parsedSession.empleadoId);
        if (found) setUsuarioActual(found);
      }
    } catch {
      // Ignorar errores de acceso a localStorage en modo privado estricto
    } finally {
      setHidratado(true);
    }
  }, []);

  const persistir = useCallback((next: DemoState) => {
    setState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignorar cuota excedida
    }
  }, []);

  const loginComoRol = useCallback((rol: RolUsuario) => {
    const porRol: Record<RolUsuario, string> = {
      admin: 'emp-1',
      gerente: 'emp-2',
      vendedor: 'emp-4',
    };
    const empleado = EMPLEADOS_SEED.find((e) => e.id === porRol[rol]) || EMPLEADOS_SEED[0];
    setUsuarioActual(empleado);
    try {
      window.localStorage.setItem(SESSION_KEY, JSON.stringify({ empleadoId: empleado.id }));
    } catch {
      // Ignorar
    }
  }, []);

  const cerrarSesion = useCallback(() => {
    setUsuarioActual(null);
    try {
      window.localStorage.removeItem(SESSION_KEY);
    } catch {
      // Ignorar
    }
  }, []);

  const restablecerDemo = useCallback(() => {
    persistir(INITIAL_STATE);
    const admin = EMPLEADOS_SEED[0];
    setUsuarioActual(admin);
    try {
      window.localStorage.setItem(SESSION_KEY, JSON.stringify({ empleadoId: admin.id }));
    } catch {
      // Ignorar
    }
  }, [persistir]);

  const agregarVehiculo = useCallback(
    (data: Omit<Vehiculo, 'id'>): Vehiculo => {
      const nuevo: Vehiculo = { ...data, id: generarId('veh') };
      persistir({ ...state, vehiculos: [nuevo, ...state.vehiculos] });
      return nuevo;
    },
    [state, persistir]
  );

  const editarVehiculo = useCallback(
    (id: string, patch: Partial<Vehiculo>) => {
      persistir({
        ...state,
        vehiculos: state.vehiculos.map((v) => (v.id === id ? { ...v, ...patch } : v)),
      });
    },
    [state, persistir]
  );

  const eliminarVehiculo = useCallback(
    (id: string) => {
      persistir({
        ...state,
        vehiculos: state.vehiculos.filter((v) => v.id !== id),
      });
    },
    [state, persistir]
  );

  const cambiarEstadoVehiculo = useCallback(
    (id: string, estado: EstadoVehiculo) => {
      editarVehiculo(id, { estado, publicado: estado === 'vendido' ? false : undefined });
    },
    [editarVehiculo]
  );

  const transferirVehiculo = useCallback(
    (id: string, nuevaSucursalId: string) => {
      editarVehiculo(id, { sucursalId: nuevaSucursalId });
    },
    [editarVehiculo]
  );

  const agregarCliente = useCallback(
    (data: Omit<Cliente, 'id' | 'fechaAlta'>): Cliente => {
      const nuevo: Cliente = {
        ...data,
        id: generarId('cli'),
        fechaAlta: new Date().toISOString().slice(0, 10),
      };
      persistir({ ...state, clientes: [nuevo, ...state.clientes] });
      return nuevo;
    },
    [state, persistir]
  );

  const editarCliente = useCallback(
    (id: string, patch: Partial<Cliente>) => {
      persistir({
        ...state,
        clientes: state.clientes.map((c) => (c.id === id ? { ...c, ...patch } : c)),
      });
    },
    [state, persistir]
  );

  const eliminarCliente = useCallback(
    (id: string) => {
      persistir({
        ...state,
        clientes: state.clientes.filter((c) => c.id !== id),
      });
    },
    [state, persistir]
  );

  const agregarLead = useCallback(
    (data: NuevoLeadInput): Lead => {
      const vendedoresSucursal = state.empleados.filter(
        (e) => e.rol === 'vendedor' && e.sucursalId === data.sucursalId && e.activo
      );
      const vendedorAsignado =
        data.vendedorId ||
        vendedoresSucursal[state.leads.length % Math.max(vendedoresSucursal.length, 1)]?.id ||
        'emp-4';

      const nuevo: Lead = {
        id: generarId('lead'),
        nombre: data.nombre.trim(),
        telefono: data.telefono.trim(),
        email: data.email.trim(),
        origen: data.origen ?? 'Web',
        etapa: 'Nuevo',
        vehiculoId: data.vehiculoId,
        sucursalId: data.sucursalId,
        vendedorId: vendedorAsignado,
        notas: data.notas.trim(),
        proximaAccion: data.proximaAccion?.trim() || 'Contactar para coordinar visita o cotización',
        fechaCreacion: new Date().toISOString().slice(0, 10),
      };

      persistir({ ...state, leads: [nuevo, ...state.leads] });
      return nuevo;
    },
    [state, persistir]
  );

  const editarLead = useCallback(
    (id: string, patch: Partial<Lead>) => {
      persistir({
        ...state,
        leads: state.leads.map((l) => (l.id === id ? { ...l, ...patch } : l)),
      });
    },
    [state, persistir]
  );

  const moverEtapaLead = useCallback(
    (id: string, etapa: EtapaLead) => {
      editarLead(id, { etapa });
    },
    [editarLead]
  );

  const eliminarLead = useCallback(
    (id: string) => {
      persistir({
        ...state,
        leads: state.leads.filter((l) => l.id !== id),
      });
    },
    [state, persistir]
  );

  const registrarVenta = useCallback(
    (data: NuevaVentaInput): Venta => {
      const vendedor = state.empleados.find((e) => e.id === data.vendedorId);
      const pct = vendedor?.porcentajeComision ?? 3.0;
      const comisionVendedor = Math.round((data.precioFinal * pct) / 100);

      const nuevaVenta: Venta = {
        id: generarId('vta'),
        fecha: new Date().toISOString().slice(0, 10),
        vehiculoId: data.vehiculoId,
        clienteId: data.clienteId,
        vendedorId: data.vendedorId,
        sucursalId: data.sucursalId,
        precioFinal: data.precioFinal,
        moneda: data.moneda,
        formaPago: data.formaPago,
        comisionVendedor,
        estado: data.estado ?? 'Completada',
        notas: data.notas?.trim() || '',
      };

      const vehiculosActualizados = state.vehiculos.map((v) =>
        v.id === data.vehiculoId ? { ...v, estado: 'vendido' as EstadoVehiculo, publicado: false } : v
      );

      persistir({
        ...state,
        ventas: [nuevaVenta, ...state.ventas],
        vehiculos: vehiculosActualizados,
      });

      return nuevaVenta;
    },
    [state, persistir]
  );

  const actualizarEstadoVenta = useCallback(
    (id: string, estado: EstadoVenta) => {
      persistir({
        ...state,
        ventas: state.ventas.map((v) => (v.id === id ? { ...v, estado } : v)),
      });
    },
    [state, persistir]
  );

  const agregarCita = useCallback(
    (data: Omit<CitaAgenda, 'id'>): CitaAgenda => {
      const nueva: CitaAgenda = { ...data, id: generarId('cit') };
      persistir({ ...state, agenda: [nueva, ...state.agenda] });
      return nueva;
    },
    [state, persistir]
  );

  const actualizarEstadoCita = useCallback(
    (id: string, estado: EstadoCita) => {
      persistir({
        ...state,
        agenda: state.agenda.map((c) => (c.id === id ? { ...c, estado } : c)),
      });
    },
    [state, persistir]
  );

  const eliminarCita = useCallback(
    (id: string) => {
      persistir({
        ...state,
        agenda: state.agenda.filter((c) => c.id !== id),
      });
    },
    [state, persistir]
  );

  const vehiculosVisiblesAdmin = useMemo(() => {
    if (!usuarioActual || usuarioActual.rol === 'admin') return state.vehiculos;
    if (usuarioActual.rol === 'gerente') {
      return state.vehiculos.filter((v) => v.sucursalId === usuarioActual.sucursalId);
    }
    return state.vehiculos.filter((v) => v.sucursalId === usuarioActual.sucursalId);
  }, [state.vehiculos, usuarioActual]);

  const clientesVisiblesAdmin = useMemo(() => {
    if (!usuarioActual || usuarioActual.rol === 'admin') return state.clientes;
    if (usuarioActual.rol === 'gerente') {
      return state.clientes.filter((c) => c.sucursalId === usuarioActual.sucursalId);
    }
    const misLeadsIds = new Set(
      state.leads.filter((l) => l.vendedorId === usuarioActual.id).map((l) => l.email.toLowerCase())
    );
    const misVentasClientes = new Set(
      state.ventas.filter((v) => v.vendedorId === usuarioActual.id).map((v) => v.clienteId)
    );
    return state.clientes.filter(
      (c) =>
        misVentasClientes.has(c.id) ||
        misLeadsIds.has(c.email.toLowerCase()) ||
        c.sucursalId === usuarioActual.sucursalId
    );
  }, [state.clientes, state.leads, state.ventas, usuarioActual]);

  const leadsVisiblesAdmin = useMemo(() => {
    if (!usuarioActual || usuarioActual.rol === 'admin') return state.leads;
    if (usuarioActual.rol === 'gerente') {
      return state.leads.filter((l) => l.sucursalId === usuarioActual.sucursalId);
    }
    return state.leads.filter((l) => l.vendedorId === usuarioActual.id);
  }, [state.leads, usuarioActual]);

  const ventasVisiblesAdmin = useMemo(() => {
    if (!usuarioActual || usuarioActual.rol === 'admin') return state.ventas;
    if (usuarioActual.rol === 'gerente') {
      return state.ventas.filter((v) => v.sucursalId === usuarioActual.sucursalId);
    }
    return state.ventas.filter((v) => v.vendedorId === usuarioActual.id);
  }, [state.ventas, usuarioActual]);

  const agendaVisibleAdmin = useMemo(() => {
    if (!usuarioActual || usuarioActual.rol === 'admin') return state.agenda;
    if (usuarioActual.rol === 'gerente') {
      return state.agenda.filter((a) => a.sucursalId === usuarioActual.sucursalId);
    }
    return state.agenda.filter((a) => a.vendedorId === usuarioActual.id);
  }, [state.agenda, usuarioActual]);

  const vendedoresVisiblesAdmin = useMemo(() => {
    if (!usuarioActual || usuarioActual.rol === 'admin') return state.empleados;
    if (usuarioActual.rol === 'gerente') {
      return state.empleados.filter((e) => e.sucursalId === usuarioActual.sucursalId);
    }
    return state.empleados.filter((e) => e.id === usuarioActual.id);
  }, [state.empleados, usuarioActual]);

  const value: DemoStoreContextValue = {
    ...state,
    hidratado,
    usuarioActual,
    loginComoRol,
    cerrarSesion,
    restablecerDemo,
    agregarVehiculo,
    editarVehiculo,
    eliminarVehiculo,
    cambiarEstadoVehiculo,
    transferirVehiculo,
    agregarCliente,
    editarCliente,
    eliminarCliente,
    agregarLead,
    editarLead,
    moverEtapaLead,
    eliminarLead,
    registrarVenta,
    actualizarEstadoVenta,
    agregarCita,
    actualizarEstadoCita,
    eliminarCita,
    vehiculosVisiblesAdmin,
    clientesVisiblesAdmin,
    leadsVisiblesAdmin,
    ventasVisiblesAdmin,
    agendaVisibleAdmin,
    vendedoresVisiblesAdmin,
  };

  return <DemoStoreContext.Provider value={value}>{children}</DemoStoreContext.Provider>;
}

export function useDemoStore(): DemoStoreContextValue {
  const ctx = useContext(DemoStoreContext);
  if (!ctx) {
    throw new Error('useDemoStore debe usarse dentro de DemoStoreProvider');
  }
  return ctx;
}
