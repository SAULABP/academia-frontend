import apiClient from "@/lib/apiClient";
import type { Producto, Venta, VentaRequest } from "@/types/tienda";

export const tiendaService = {
  listarProductos: async (): Promise<Producto[]> => {
    const response = await apiClient.get<Producto[]>("/productos");
    return response.data;
  },

  procesarVenta: async (datos: VentaRequest): Promise<Venta> => {
    const response = await apiClient.post<Venta>("/ventas", datos);
    return response.data;
  },
};