import apiClient from "@/lib/apiClient";
import type { Deporte, DeporteRequest } from "@/types/deporte";

export const deporteService = {
  listar: async (): Promise<Deporte[]> => {
    const response = await apiClient.get<Deporte[]>("/deportes");
    return response.data;
  },
  crear: async (datos: DeporteRequest): Promise<Deporte> => {
    const response = await apiClient.post<Deporte>("/deportes", datos);
    return response.data;
  },
  actualizar: async (id: number, datos: DeporteRequest): Promise<Deporte> => {
    const response = await apiClient.put<Deporte>(`/deportes/${id}`, datos);
    return response.data;
  },
  eliminar: async (id: number): Promise<void> => {
    await apiClient.delete(`/deportes/${id}`);
  },
};