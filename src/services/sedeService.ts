import apiClient from "@/lib/apiClient";
import type { Sede, SedeRequest } from "@/types/sede";



export const sedeService = {
  listar: async (): Promise<Sede[]> => {
    const response = await apiClient.get<Sede[]>("/sedes");
    return response.data;
  },

  crear: async (datos: SedeRequest): Promise<Sede> => {
    const response = await apiClient.post<Sede>("/sedes", datos);
    return response.data;
  },

  actualizar: async (id: number, datos: SedeRequest): Promise<Sede> => {
    const response = await apiClient.put<Sede>(`/sedes/${id}`, datos);
    return response.data;
  },

  eliminar: async (id: number): Promise<void> => {
    await apiClient.delete(`/sedes/${id}`);
  },
};