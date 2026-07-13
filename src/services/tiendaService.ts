import apiClient from "@/lib/apiClient";
import type { Producto, Venta, VentaRequest, ProductoRequest } from "@/types/tienda";

export const tiendaService = {
  listarProductos: async (): Promise<Producto[]> => {
    const response = await apiClient.get<Producto[]>("/productos");
    return response.data;
  },

  procesarVenta: async (datos: VentaRequest): Promise<Venta> => {
    const response = await apiClient.post<Venta>("/ventas", datos);
    return response.data;
  },
  crearProducto: async (datos: ProductoRequest): Promise<Producto> => {
    const response = await apiClient.post<Producto>("/productos", datos);
    return response.data;
  },

  actualizarProducto: async (id: number, datos: ProductoRequest): Promise<Producto> => {
    const response = await apiClient.put<Producto>(`/productos/${id}`, datos);
    return response.data;
  },

  eliminarProducto: async (id: number): Promise<void> => {
    await apiClient.delete(`/productos/${id}`);
  },

  subirImagen: async (id: number, archivo: File): Promise<Producto> => {
    const formData = new FormData();
    formData.append("archivo", archivo);
    const response = await apiClient.post<Producto>(
      `/productos/${id}/imagen`,
      formData,
      { headers: { "Content-Type": "multipart/form-data" } }
    );
    return response.data;
  },
};