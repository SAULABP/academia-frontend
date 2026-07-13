import apiClient from "@/lib/apiClient";
import type { Cuota, PagoRequest, EstadoCuota } from "@/types/cobranza";

export const cobranzaService = {
  listar: async (params?: {
    alumnoId?: number;
    estado?: EstadoCuota;
  }): Promise<Cuota[]> => {
    const response = await apiClient.get<Cuota[]>("/cuotas", { params });
    return response.data;
  },

  registrarPago: async (datos: PagoRequest): Promise<Cuota> => {
    const response = await apiClient.post<Cuota>("/cuotas/pagar", datos);
    return response.data;
  },

  generarCuota: async (
    alumnoId: number,
    periodo: string,
    fechaVencimiento: string
  ): Promise<Cuota> => {
    const response = await apiClient.post<Cuota>(
      "/cuotas/generar",
      null,
      { params: { alumnoId, periodo, fechaVencimiento } }
    );
    return response.data;
  },

  generarMasivo: async (
    periodo: string,
    fechaVencimiento: string
  ): Promise<Cuota[]> => {
    const response = await apiClient.post<Cuota[]>(
      "/cuotas/generar-masivo",
      null,
      { params: { periodo, fechaVencimiento } }
    );
    return response.data;
  },
};