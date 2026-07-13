import { useEffect, useState } from "react";
import { tiendaService } from "@/services/tiendaService";
import { sedeService } from "@/services/sedeService";
import type { Producto, ItemCarrito } from "@/types/tienda";
import type { MetodoPago } from "@/types/cobranza";
import type { Sede } from "@/types/sede";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Plus, Minus, Trash2, ShoppingCart } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import ProductoFormDialog from "@/components/ProductoFormDialog";
import { Pencil, Trash2 as TrashIcon } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const metodos: MetodoPago[] = ["EFECTIVO", "YAPE", "PLIN", "TRANSFERENCIA", "TARJETA"];
const API_URL = import.meta.env.VITE_API_URL;

export default function TiendaPage() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [carrito, setCarrito] = useState<ItemCarrito[]>([]);
  const [sedes, setSedes] = useState<Sede[]>([]);
  const [sedeId, setSedeId] = useState<number>(0);
  const [metodoPago, setMetodoPago] = useState<MetodoPago>("EFECTIVO");
  const [busqueda, setBusqueda] = useState("");
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [procesando, setProcesando] = useState(false);
  const [vista, setVista] = useState<"vender" | "productos">("vender");
  const [modalProducto, setModalProducto] = useState(false);
  const [productoEditar, setProductoEditar] = useState<Producto | null>(null);

  useEffect(() => {
    cargarProductos();
    sedeService.listar().then(setSedes).catch(() => {});
  }, []);

  const cargarProductos = async () => {
    try {
      setCargando(true);
      const data = await tiendaService.listarProductos();
      setProductos(data);
    } catch {
      setError("No se pudieron cargar los productos.");
    } finally {
      setCargando(false);
    }
  };

  const productosFiltrados = productos.filter((p) =>
    p.nombre.toLowerCase().includes(busqueda.toLowerCase())
  );

  // --- Lógica del carrito ---
  const agregarAlCarrito = (producto: Producto) => {
    setCarrito((prev) => {
      const existente = prev.find((item) => item.producto.id === producto.id);
      if (existente) {
        // Ya está: aumenta cantidad (si hay stock)
        if (existente.cantidad >= producto.stock) return prev;
        return prev.map((item) =>
          item.producto.id === producto.id
            ? { ...item, cantidad: item.cantidad + 1 }
            : item
        );
      }
      return [...prev, { producto, cantidad: 1 }];
    });
  };

  const cambiarCantidad = (productoId: number, delta: number) => {
    setCarrito((prev) =>
      prev
        .map((item) => {
          if (item.producto.id === productoId) {
            const nuevaCantidad = item.cantidad + delta;
            if (nuevaCantidad > item.producto.stock) return item;
            return { ...item, cantidad: nuevaCantidad };
          }
          return item;
        })
        .filter((item) => item.cantidad > 0)
    );
  };

  const quitarDelCarrito = (productoId: number) => {
    setCarrito((prev) => prev.filter((item) => item.producto.id !== productoId));
  };

  const total = carrito.reduce(
    (suma, item) => suma + item.producto.precio * item.cantidad,
    0
  );

  // --- Procesar la venta ---
  const procesarVenta = async () => {
    setError("");
    setMensaje("");
    if (carrito.length === 0) {
      setError("El carrito está vacío.");
      return;
    }
    if (!sedeId) {
      setError("Selecciona una sede.");
      return;
    }
    setProcesando(true);
    try {
      await tiendaService.procesarVenta({
        sedeId,
        metodoPago,
        items: carrito.map((item) => ({
          productoId: item.producto.id,
          cantidad: item.cantidad,
        })),
      });
      setMensaje("Venta procesada con éxito.");
      setCarrito([]);
      cargarProductos(); // recargar para ver stock actualizado
    } catch (err: any) {
      setError(err.response?.data?.mensaje || "No se pudo procesar la venta.");
    } finally {
      setProcesando(false);
    }
  };

  const abrirNuevoProducto = () => {
    setProductoEditar(null);
    setModalProducto(true);
  };

  const abrirEditarProducto = (producto: Producto) => {
    setProductoEditar(producto);
    setModalProducto(true);
  };

  const eliminarProducto = async (producto: Producto) => {
    if (!confirm(`¿Eliminar "${producto.nombre}"?`)) return;
    try {
      await tiendaService.eliminarProducto(producto.id);
      cargarProductos();
    } catch (err: any) {
      alert(err.response?.data?.mensaje || "No se pudo eliminar el producto.");
    }
  };

  return (
    <div className="flex flex-col gap-6 h-[calc(100vh-4rem)]">
      {/* Header con toggle Vender / Productos */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Tienda</h1>
          <p className="text-muted-foreground">
            {vista === "vender" ? "Punto de venta" : "Gestión de productos"}
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant={vista === "vender" ? "default" : "outline"}
            onClick={() => setVista("vender")}
          >
            Vender
          </Button>
          <Button
            variant={vista === "productos" ? "default" : "outline"}
            onClick={() => setVista("productos")}
          >
            Productos
          </Button>
        </div>
      </div>

      {/* ==================== VISTA VENDER (POS) ==================== */}
      {vista === "vender" && (
        <div className="flex gap-6 flex-1 overflow-hidden">
          {/* Columna izquierda: catálogo */}
          <div className="flex-1 flex flex-col gap-4">
            <Input
              placeholder="Buscar producto..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className="max-w-sm"
            />

            {cargando && <p className="text-muted-foreground">Cargando...</p>}

            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 overflow-y-auto pr-2">
              {productosFiltrados.map((producto) => (
                <div
                  key={producto.id}
                  className="border rounded-lg bg-background overflow-hidden flex flex-col h-full"
                >
                  <div className="h-48 bg-muted flex items-center justify-center overflow-hidden shrink-0">
                    {producto.imagenUrl ? (
                      <img
                        src={`${API_URL}/productos/imagen/${producto.imagenUrl}`}
                        alt={producto.nombre}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <ShoppingCart className="text-muted-foreground/30" size={40} />
                    )}
                  </div>
                  <div className="p-3 flex flex-col gap-1 flex-1">
                    <Badge variant="secondary" className="w-fit text-xs">
                      {producto.categoria}
                    </Badge>
                    <p className="font-medium text-sm">{producto.nombre}</p>
                    <p className="text-lg font-bold">S/ {producto.precio.toFixed(2)}</p>
                    <p className="text-xs text-muted-foreground">Stock: {producto.stock}</p>
                    <Button
                      size="sm"
                      className="mt-auto gap-1"
                      disabled={producto.stock === 0}
                      onClick={() => agregarAlCarrito(producto)}
                    >
                      <Plus size={14} />
                      Agregar
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Columna derecha: carrito */}
          <div className="w-80 border rounded-lg bg-background flex flex-col">
            <div className="p-4 border-b">
              <h2 className="font-semibold flex items-center gap-2">
                <ShoppingCart size={18} />
                Carrito
              </h2>
            </div>

            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
              {carrito.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">
                  Carrito vacío
                </p>
              ) : (
                carrito.map((item) => (
                  <div key={item.producto.id} className="flex flex-col gap-1 border-b pb-2">
                    <div className="flex justify-between items-start">
                      <p className="text-sm font-medium">{item.producto.nombre}</p>
                      <button
                        onClick={() => quitarDelCarrito(item.producto.id)}
                        className="text-destructive"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-6 w-6"
                          onClick={() => cambiarCantidad(item.producto.id, -1)}
                        >
                          <Minus size={12} />
                        </Button>
                        <span className="text-sm w-6 text-center">{item.cantidad}</span>
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-6 w-6"
                          onClick={() => cambiarCantidad(item.producto.id, 1)}
                        >
                          <Plus size={12} />
                        </Button>
                      </div>
                      <span className="text-sm font-medium">
                        S/ {(item.producto.precio * item.cantidad).toFixed(2)}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="p-4 border-t flex flex-col gap-3">
              <div className="flex flex-col gap-2">
                <Select value={sedeId ? String(sedeId) : ""} onValueChange={(v) => setSedeId(Number(v))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Sede" />
                  </SelectTrigger>
                  <SelectContent>
                    {sedes.map((s) => (
                      <SelectItem key={s.id} value={String(s.id)}>
                        {s.nombre}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={metodoPago} onValueChange={(v) => setMetodoPago(v as MetodoPago)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {metodos.map((m) => (
                      <SelectItem key={m} value={m}>{m}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex justify-between text-lg font-bold">
                <span>Total:</span>
                <span>S/ {total.toFixed(2)}</span>
              </div>

              {error && <p className="text-sm text-destructive">{error}</p>}
              {mensaje && <p className="text-sm text-green-600">{mensaje}</p>}

              <Button
                onClick={procesarVenta}
                disabled={procesando || carrito.length === 0}
              >
                {procesando ? "Procesando..." : "Procesar venta"}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== VISTA PRODUCTOS (gestión) ==================== */}
      {vista === "productos" && (
        <div className="flex flex-col gap-4 flex-1 overflow-auto">
          <div className="flex justify-end">
            <Button onClick={abrirNuevoProducto} className="gap-2">
              <Plus size={18} />
              Nuevo producto
            </Button>
          </div>

          <div className="rounded-md border bg-background">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Producto</TableHead>
                  <TableHead>Categoría</TableHead>
                  <TableHead className="text-right">Precio</TableHead>
                  <TableHead className="text-right">Stock</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {productos.map((producto) => (
                  <TableRow key={producto.id}>
                    <TableCell className="font-medium">{producto.nombre}</TableCell>
                    <TableCell>
                      <Badge variant="secondary">{producto.categoria}</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      S/ {producto.precio.toFixed(2)}
                    </TableCell>
                    <TableCell className="text-right">{producto.stock}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex gap-1 justify-end">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => abrirEditarProducto(producto)}
                          className="gap-1"
                        >
                          <Pencil size={14} />
                          Editar
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => eliminarProducto(producto)}
                          className="gap-1 text-destructive"
                        >
                          <TrashIcon size={14} />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      {/* Modal de crear/editar producto */}
      <ProductoFormDialog
        abierto={modalProducto}
        onCerrar={() => setModalProducto(false)}
        onGuardado={cargarProductos}
        productoEditar={productoEditar}
      />
    </div>
  );
}