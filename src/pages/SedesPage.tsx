import { useEffect, useState } from "react";
import { sedeService } from "@/services/sedeService";
import type { Sede, SedeRequest } from "@/types/sede";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, Pencil, Trash2 } from "lucide-react";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";

const formVacio: SedeRequest = { nombre: "", direccion: null, telefono: null };

export default function SedesPage() {
  const [sedes, setSedes] = useState<Sede[]>([]);
  const [cargando, setCargando] = useState(true);
  const [modal, setModal] = useState(false);
  const [editarId, setEditarId] = useState<number | null>(null);
  const [form, setForm] = useState<SedeRequest>(formVacio);
  const [error, setError] = useState("");
  const [guardando, setGuardando] = useState(false);

  useEffect(() => { cargar(); }, []);

  const cargar = async () => {
    try {
      setCargando(true);
      setSedes(await sedeService.listar());
    } finally {
      setCargando(false);
    }
  };

  const abrirNuevo = () => {
    setEditarId(null);
    setForm(formVacio);
    setError("");
    setModal(true);
  };

  const abrirEditar = (sede: Sede) => {
    setEditarId(sede.id);
    setForm({ nombre: sede.nombre, direccion: sede.direccion, telefono: sede.telefono });
    setError("");
    setModal(true);
  };

  const guardar = async () => {
    setError("");
    setGuardando(true);
    try {
      if (editarId) {
        await sedeService.actualizar(editarId, form);
      } else {
        await sedeService.crear(form);
      }
      setModal(false);
      cargar();
    } catch (err: any) {
      setError(err.response?.data?.mensaje || "No se pudo guardar la sede.");
    } finally {
      setGuardando(false);
    }
  };

  const eliminar = async (sede: Sede) => {
    if (!confirm(`¿Eliminar la sede "${sede.nombre}"?`)) return;
    try {
      await sedeService.eliminar(sede.id);
      cargar();
    } catch (err: any) {
      alert(err.response?.data?.mensaje || "No se pudo eliminar (puede tener alumnos o categorías).");
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Sedes</h1>
          <p className="text-muted-foreground">Locales de la academia</p>
        </div>
        <Button onClick={abrirNuevo} className="gap-2">
          <Plus size={18} /> Nueva sede
        </Button>
      </div>

      {cargando ? (
        <p className="text-muted-foreground">Cargando...</p>
      ) : (
        <div className="rounded-md border bg-background">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nombre</TableHead>
                <TableHead>Dirección</TableHead>
                <TableHead>Teléfono</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sedes.map((sede) => (
                <TableRow key={sede.id}>
                  <TableCell className="font-medium">{sede.nombre}</TableCell>
                  <TableCell>{sede.direccion || "—"}</TableCell>
                  <TableCell>{sede.telefono || "—"}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex gap-1 justify-end">
                      <Button variant="ghost" size="sm" onClick={() => abrirEditar(sede)} className="gap-1">
                        <Pencil size={14} /> Editar
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => eliminar(sede)} className="text-destructive">
                        <Trash2 size={14} />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <Dialog open={modal} onOpenChange={setModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editarId ? "Editar sede" : "Nueva sede"}</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-4 py-4">
            <div className="flex flex-col gap-2">
              <Label>Nombre</Label>
              <Input value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} />
            </div>
            <div className="flex flex-col gap-2">
              <Label>Dirección</Label>
              <Input value={form.direccion || ""} onChange={(e) => setForm({ ...form, direccion: e.target.value || null })} />
            </div>
            <div className="flex flex-col gap-2">
              <Label>Teléfono</Label>
              <Input value={form.telefono || ""} onChange={(e) => setForm({ ...form, telefono: e.target.value || null })} />
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setModal(false)}>Cancelar</Button>
            <Button onClick={guardar} disabled={guardando}>
              {guardando ? "Guardando..." : "Guardar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}