import apiClient from "@/lib/apiClient";
import type { ReporteResumen } from "@/types/reporte";

export const reporteService = {
  resumen: async (periodo: string): Promise<ReporteResumen> => {
    const response = await apiClient.get<ReporteResumen>("/reportes/resumen", {
      params: { periodo },
    });
    return response.data;
  },
};