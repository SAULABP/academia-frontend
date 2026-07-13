import type { MetodoPago } from "@/types/cobranza";

export type CategoriaProducto = "VESTIMENTA" | "ACCESORIOS" | "EQUIPAMIENTO";

export interface Producto {
  id: number;
  nombre: string;
  categoria: CategoriaProducto;
  precio: number;
  stock: number;
  imagenUrl: string | null;
}

export interface ItemCarrito {
  producto: Producto;
  cantidad: number;
}

export interface DetalleVentaRequest {
  productoId: number;
  cantidad: number;
}

export interface VentaRequest {
  sedeId: number;
  metodoPago: MetodoPago;
  items: DetalleVentaRequest[];
}

export interface DetalleVentaResponse {
  productoId: number;
  productoNombre: string;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
}

export interface Venta {
  id: number;
  fecha: string;
  total: number;
  metodoPago: MetodoPago;
  sedeId: number;
  sedeNombre: string;
  detalles: DetalleVentaResponse[];
}

export interface ProductoRequest {
  nombre: string;
  categoria: CategoriaProducto;
  precio: number;
  stock: number;
}