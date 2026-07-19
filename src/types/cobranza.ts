export type EstadoCuota = "PENDIENTE" | "PARCIAL" | "PAGADA" | "VENCIDA";

export type MetodoPago =
  | "EFECTIVO"
  | "YAPE"
  | "PLIN"
  | "TRANSFERENCIA"
  | "TARJETA";

export interface Cuota {
  id: number;
  periodo: string;
  montoTotal: number;
  montoPagado: number;
  saldoPendiente: number;
  fechaVencimiento: string;
  estado: EstadoCuota;
  alumnoId: number;
  alumnoNombreCompleto: string;
  tipo: TipoCuota;
  apoderadoNombre: string | null;
  apoderadoTelefono: string | null;
}

export interface PagoRequest {
  cuotaId: number;
  monto: number;
  metodoPago: MetodoPago;
}

export type TipoCuota = "MENSUALIDAD" | "MATRICULA";