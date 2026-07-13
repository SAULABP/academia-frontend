import apiClient from "@/lib/apiClient";
import type { Sede } from "@/types/sede";

export const sedeService = {
  listar: async (): Promise<Sede[]> => {
    const response = await apiClient.get<Sede[]>("/sedes");
    return response.data;
  },
};