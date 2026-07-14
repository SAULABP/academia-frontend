import apiClient from "@/lib/apiClient";
import type { Egreso, EgresoRequest } from "@/types/egreso";

export const egresoService = {
  listar: async (): Promise<Egreso[]> => {
    const response = await apiClient.get<Egreso[]>("/egresos");
    return response.data;
  },
  crear: async (datos: EgresoRequest): Promise<Egreso> => {
    const response = await apiClient.post<Egreso>("/egresos", datos);
    return response.data;
  },
  actualizar: async (id: number, datos: EgresoRequest): Promise<Egreso> => {
    const response = await apiClient.put<Egreso>(`/egresos/${id}`, datos);
    return response.data;
  },
  eliminar: async (id: number): Promise<void> => {
    await apiClient.delete(`/egresos/${id}`);
  },
};