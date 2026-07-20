import type { Cuota } from "@/types/cobranza";

export interface Dashboard {
  totalAlumnos: number;
  cuotasPendientes: number;
  montoPorCobrar: number;
  ingresosMes: number;
  egresosMes: number;
  balanceMes: number;
  cuotasPorVencer: Cuota[];
  alumnosPorSede: AlumnosPorSede[];
}
export interface AlumnosPorSede {
  sedeNombre: string;
  cantidad: number;
}