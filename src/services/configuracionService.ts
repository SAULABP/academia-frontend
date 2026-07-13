import apiClient from "@/lib/apiClient";
import type { Configuracion, ConfiguracionRequest } from "@/types/configuracion";

export const configuracionService = {
  obtener: async (): Promise<Configuracion> => {
    const response = await apiClient.get<Configuracion>("/configuracion");
    return response.data;
  },

  actualizar: async (datos: ConfiguracionRequest): Promise<Configuracion> => {
    const response = await apiClient.put<Configuracion>("/configuracion", datos);
    return response.data;
  },

  subirLogo: async (archivo: File): Promise<Configuracion> => {
    const formData = new FormData();
    formData.append("archivo", archivo);
    const response = await apiClient.post<Configuracion>(
      "/configuracion/logo",
      formData,
      { headers: { "Content-Type": "multipart/form-data" } }
    );
    return response.data;
  },
};