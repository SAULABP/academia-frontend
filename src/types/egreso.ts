export type CategoriaEgreso =
  | "ALQUILER"
  | "SUELDOS"
  | "SERVICIOS"
  | "MATERIALES"
  | "MANTENIMIENTO"
  | "OTROS";

export interface Egreso {
  id: number;
  concepto: string;
  monto: number;
  fecha: string;
  categoria: CategoriaEgreso;
  sede: { id: number; nombre: string } | null;
}

export interface EgresoRequest {
  concepto: string;
  monto: number;
  fecha: string;
  categoria: CategoriaEgreso;
  sede: { id: number } | null;
}