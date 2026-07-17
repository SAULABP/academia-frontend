import apiClient from "@/lib/apiClient";
import type { Alumno, AlumnoRequest } from "@/types/alumno";

export const alumnoService = {
  listar: async (sedeId?: number): Promise<Alumno[]> => {
    const params = sedeId ? { sedeId } : {};
    const response = await apiClient.get<Alumno[]>("/alumnos", { params });
    return response.data;
  },

  buscar: async (texto: string): Promise<Alumno[]> => {
    const response = await apiClient.get<Alumno[]>("/alumnos/buscar", {
      params: { texto },
    });
    return response.data;
  },

  obtener: async (id: number): Promise<Alumno> => {
    const response = await apiClient.get<Alumno>(`/alumnos/${id}`);
    return response.data;
  },

  crear: async (datos: AlumnoRequest): Promise<Alumno> => {
    const response = await apiClient.post<Alumno>("/alumnos", datos);
    return response.data;
  },

  actualizar: async (id: number, datos: AlumnoRequest): Promise<Alumno> => {
    const response = await apiClient.put<Alumno>(`/alumnos/${id}`, datos);
    return response.data;
  },
  eliminar: async (id: number): Promise<void> => {
    await apiClient.delete(`/alumnos/${id}`);
  },

  subirFoto: async (id: number, archivo: File): Promise<Alumno> => {
    const formData = new FormData();
    formData.append("archivo", archivo);
    const response = await apiClient.post<Alumno>(`/alumnos/${id}/foto`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  },
};