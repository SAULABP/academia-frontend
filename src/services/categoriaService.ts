import apiClient from "@/lib/apiClient";
import type { Categoria } from "@/types/categoria";

export const categoriaService = {
  listar: async (sedeId?: number): Promise<Categoria[]> => {
    const params = sedeId ? { sedeId } : {};
    const response = await apiClient.get<Categoria[]>("/categorias", { params });
    return response.data;
  },
};