import { useEffect, useState } from "react";
import { deporteService } from "@/services/deporteService";
import type { Deporte, DeporteRequest } from "@/types/deporte";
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

export default function DeportesPage() {
  const [deportes, setDeportes] = useState<Deporte[]>([]);
  const [cargando, setCargando] = useState(true);
  const [modal, setModal] = useState(false);
  const [editarId, setEditarId] = useState<number | null>(null);
  const [nombre, setNombre] = useState("");
  const [error, setError] = useState("");
  const [guardando, setGuardando] = useState(false);

  useEffect(() => { cargar(); }, []);

  const cargar = async () => {
    try {
      setCargando(true);
      setDeportes(await deporteService.listar());
    } finally {
      setCargando(false);
    }
  };

  const abrirNuevo = () => {
    setEditarId(null);
    setNombre("");
    setError("");
    setModal(true);
  };

  const abrirEditar = (d: Deporte) => {
    setEditarId(d.id);
    setNombre(d.nombre);
    setError("");
    setModal(true);
  };

  const guardar = async () => {
    setError("");
    setGuardando(true);
    try {
      const datos: DeporteRequest = { nombre };
      if (editarId) {
        await deporteService.actualizar(editarId, datos);
      } else {
        await deporteService.crear(datos);
      }
      setModal(false);
      cargar();
    } catch (err: any) {
      setError(err.response?.data?.mensaje || "No se pudo guardar el deporte.");
    } finally {
      setGuardando(false);
    }
  };

  const eliminar = async (d: Deporte) => {
    if (!confirm(`¿Eliminar el deporte "${d.nombre}"?`)) return;
    try {
      await deporteService.eliminar(d.id);
      cargar();
    } catch (err: any) {
      alert(err.response?.data?.mensaje || "No se pudo eliminar (puede tener categorías).");
    }
  };

  return (
    <div className="flex flex-col gap-6 max-w-2xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Deportes</h1>
          <p className="text-muted-foreground">Disciplinas de la academia</p>
        </div>
        <Button onClick={abrirNuevo} className="gap-2">
          <Plus size={18} /> Nuevo deporte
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
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {deportes.map((d) => (
                <TableRow key={d.id}>
                  <TableCell className="font-medium">{d.nombre}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex gap-1 justify-end">
                      <Button variant="ghost" size="sm" onClick={() => abrirEditar(d)} className="gap-1">
                        <Pencil size={14} /> Editar
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => eliminar(d)} className="text-destructive">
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
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>{editarId ? "Editar deporte" : "Nuevo deporte"}</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-4 py-4">
            <div className="flex flex-col gap-2">
              <Label>Nombre</Label>
              <Input value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Vóley, Básquet..." />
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