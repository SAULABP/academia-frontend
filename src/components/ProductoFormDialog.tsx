import { useEffect, useState } from "react";
import { tiendaService } from "@/services/tiendaService";
import type { Producto, ProductoRequest, CategoriaProducto } from "@/types/tienda";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Props {
  abierto: boolean;
  onCerrar: () => void;
  onGuardado: () => void;
  productoEditar?: Producto | null;
}

const categorias: CategoriaProducto[] = ["VESTIMENTA", "ACCESORIOS", "EQUIPAMIENTO"];

const formVacio: ProductoRequest = {
  nombre: "",
  categoria: "VESTIMENTA",
  precio: 0,
  stock: 0,
};

export default function ProductoFormDialog({
  abierto,
  onCerrar,
  onGuardado,
  productoEditar,
}: Props) {
  const [form, setForm] = useState<ProductoRequest>(formVacio);
  const [imagenArchivo, setImagenArchivo] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [guardando, setGuardando] = useState(false);

  const esEdicion = !!productoEditar;

  useEffect(() => {
    setImagenArchivo(null);
    setError("");
    if (productoEditar) {
      setForm({
        nombre: productoEditar.nombre,
        categoria: productoEditar.categoria,
        precio: productoEditar.precio,
        stock: productoEditar.stock,
      });
    } else {
      setForm(formVacio);
    }
  }, [productoEditar, abierto]);

  const actualizarCampo = (campo: keyof ProductoRequest, valor: any) => {
    setForm((prev) => ({ ...prev, [campo]: valor }));
  };

  const handleGuardar = async () => {
    setError("");
    setGuardando(true);
    try {
      let productoGuardado: Producto;

      if (esEdicion && productoEditar) {
        productoGuardado = await tiendaService.actualizarProducto(productoEditar.id, form);
      } else {
        productoGuardado = await tiendaService.crearProducto(form);
      }

      if (imagenArchivo) {
        await tiendaService.subirImagen(productoGuardado.id, imagenArchivo);
      }

      onGuardado();
      onCerrar();
    } catch (err: any) {
      setError(err.response?.data?.mensaje || "No se pudo guardar el producto.");
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Dialog open={abierto} onOpenChange={onCerrar}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{esEdicion ? "Editar producto" : "Nuevo producto"}</DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-4 py-4">
          <div className="flex flex-col gap-2">
            <Label>Nombre</Label>
            <Input
              value={form.nombre}
              onChange={(e) => actualizarCampo("nombre", e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label>Categoría</Label>
            <Select
              value={form.categoria}
              onValueChange={(v) => actualizarCampo("categoria", v as CategoriaProducto)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {categorias.map((c) => (
                  <SelectItem key={c} value={c}>{c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label>Precio (S/)</Label>
              <Input
                type="number"
                value={form.precio}
                onChange={(e) => actualizarCampo("precio", Number(e.target.value))}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label>Stock</Label>
              <Input
                type="number"
                value={form.stock}
                onChange={(e) => actualizarCampo("stock", Number(e.target.value))}
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Label>Imagen (opcional)</Label>
            <Input
              type="file"
              accept="image/*"
              onChange={(e) =>
                setImagenArchivo(e.target.files ? e.target.files[0] : null)
              }
            />
            {esEdicion && productoEditar?.imagenUrl && !imagenArchivo && (
              <p className="text-xs text-muted-foreground">
                Ya tiene imagen. Selecciona una nueva para reemplazarla.
              </p>
            )}
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onCerrar}>Cancelar</Button>
          <Button onClick={handleGuardar} disabled={guardando}>
            {guardando ? "Guardando..." : "Guardar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}