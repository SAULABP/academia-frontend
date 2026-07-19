import apiClient from "@/lib/apiClient";
import type { Usuario, RegistroRequest } from "@/types/usuario";

export const usuarioService = {
  listar: async (): Promise<Usuario[]> => {
    const response = await apiClient.get<Usuario[]>("/auth/usuarios");
    return response.data;
  },
  crear: async (datos: RegistroRequest): Promise<void> => {
    await apiClient.post("/auth/registro", datos);
  },
  cambiarEstado: async (id: number, activo: boolean): Promise<void> => {
    await apiClient.put(`/auth/usuarios/${id}/estado`, null, { params: { activo } });
  },
};