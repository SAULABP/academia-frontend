import type { CategoriaEgreso } from "@/types/egreso";

export interface EgresoPorCategoria {
  categoria: CategoriaEgreso;
  total: number;
}

export interface ReporteResumen {
  periodo: string;
  ingresosCuotas: number;
  ingresosVentas: number;
  totalIngresos: number;
  totalEgresos: number;
  balance: number;
  egresosPorCategoria: EgresoPorCategoria[];
}