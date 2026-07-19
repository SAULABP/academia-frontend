import apiClient from "@/lib/apiClient";
import type { Categoria, CategoriaRequest, CategoriaConConteo, AlumnoInscrito } from "@/types/categoria";



export const categoriaService = {
  listar: async (sedeId?: number): Promise<Categoria[]> => {
    const params = sedeId ? { sedeId } : {};
    const response = await apiClient.get<Categoria[]>("/categorias", { params });
    return response.data;
  },
  crear: async (datos: CategoriaRequest): Promise<Categoria> => {
    const response = await apiClient.post<Categoria>("/categorias", datos);
    return response.data;
  },
  actualizar: async (id: number, datos: CategoriaRequest): Promise<Categoria> => {
    const response = await apiClient.put<Categoria>(`/categorias/${id}`, datos);
    return response.data;
  },
  eliminar: async (id: number): Promise<void> => {
    await apiClient.delete(`/categorias/${id}`);
  },
  listarConConteo: async (): Promise<CategoriaConConteo[]> => {
    const response = await apiClient.get<CategoriaConConteo[]>("/categorias/con-conteo");
    return response.data;
  },

  listarInscritos: async (categoriaId: number): Promise<AlumnoInscrito[]> => {
    const response = await apiClient.get<AlumnoInscrito[]>(
      `/inscripciones/categoria/${categoriaId}/inscritos`
    );
    return response.data;
  },

  desactivarInscripcion: async (inscripcionId: number): Promise<void> => {
    await apiClient.put(`/inscripciones/${inscripcionId}/desactivar`);
  },
};