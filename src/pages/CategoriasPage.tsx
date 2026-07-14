import { useEffect, useState } from "react";
import { categoriaService } from "@/services/categoriaService";
import { deporteService } from "@/services/deporteService";
import { sedeService } from "@/services/sedeService";
import type { Categoria, CategoriaRequest } from "@/types/categoria";
import type { Deporte } from "@/types/deporte";
import type { Sede } from "@/types/sede";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Plus, Pencil, Trash2 } from "lucide-react";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";

interface FormState {
  nombre: string;
  edadMinima: string;
  edadMaxima: string;
  deporteId: string;
  sedeId: string;
}

const formVacio: FormState = {
  nombre: "", edadMinima: "", edadMaxima: "", deporteId: "", sedeId: "",
};

export default function CategoriasPage() {
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [deportes, setDeportes] = useState<Deporte[]>([]);
  const [sedes, setSedes] = useState<Sede[]>([]);
  const [cargando, setCargando] = useState(true);
  const [modal, setModal] = useState(false);
  const [editarId, setEditarId] = useState<number | null>(null);
  const [form, setForm] = useState<FormState>(formVacio);
  const [error, setError] = useState("");
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    cargar();
    deporteService.listar().then(setDeportes).catch(() => {});
    sedeService.listar().then(setSedes).catch(() => {});
  }, []);

  const cargar = async () => {
    try {
      setCargando(true);
      setCategorias(await categoriaService.listar());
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

  const abrirEditar = (c: Categoria) => {
    setEditarId(c.id);
    setForm({
      nombre: c.nombre,
      edadMinima: c.edadMinima != null ? String(c.edadMinima) : "",
      edadMaxima: c.edadMaxima != null ? String(c.edadMaxima) : "",
      deporteId: String(c.deporte.id),
      sedeId: String(c.sede.id),
    });
    setError("");
    setModal(true);
  };

  const guardar = async () => {
    setError("");
    if (!form.deporteId || !form.sedeId) {
      setError("Selecciona deporte y sede.");
      return;
    }
    setGuardando(true);
    try {
      const datos: CategoriaRequest = {
        nombre: form.nombre,
        edadMinima: form.edadMinima ? Number(form.edadMinima) : null,
        edadMaxima: form.edadMaxima ? Number(form.edadMaxima) : null,
        deporte: { id: Number(form.deporteId) },
        sede: { id: Number(form.sedeId) },
      };
      if (editarId) {
        await categoriaService.actualizar(editarId, datos);
      } else {
        await categoriaService.crear(datos);
      }
      setModal(false);
      cargar();
    } catch (err: any) {
      setError(err.response?.data?.mensaje || "No se pudo guardar la categoría.");
    } finally {
      setGuardando(false);
    }
  };

  const eliminar = async (c: Categoria) => {
    if (!confirm(`¿Eliminar la categoría "${c.nombre}"?`)) return;
    try {
      await categoriaService.eliminar(c.id);
      cargar();
    } catch (err: any) {
      alert(err.response?.data?.mensaje || "No se pudo eliminar (puede tener alumnos inscritos).");
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Categorías</h1>
          <p className="text-muted-foreground">Grupos por deporte y edad</p>
        </div>
        <Button onClick={abrirNuevo} className="gap-2">
          <Plus size={18} /> Nueva categoría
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
                <TableHead>Deporte</TableHead>
                <TableHead>Sede</TableHead>
                <TableHead>Edades</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {categorias.map((c) => (
                <TableRow key={c.id}>
                  <TableCell className="font-medium">{c.nombre}</TableCell>
                  <TableCell><Badge variant="secondary">{c.deporte.nombre}</Badge></TableCell>
                  <TableCell>{c.sede.nombre}</TableCell>
                  <TableCell>
                    {c.edadMinima ?? "?"} - {c.edadMaxima ?? "?"} años
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex gap-1 justify-end">
                      <Button variant="ghost" size="sm" onClick={() => abrirEditar(c)} className="gap-1">
                        <Pencil size={14} /> Editar
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => eliminar(c)} className="text-destructive">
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
            <DialogTitle>{editarId ? "Editar categoría" : "Nueva categoría"}</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-4 py-4">
            <div className="flex flex-col gap-2">
              <Label>Nombre</Label>
              <Input value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} placeholder="Vóley Sub-14" />
            </div>
            <div className="flex flex-col gap-2">
              <Label>Deporte</Label>
              <Select value={form.deporteId} onValueChange={(v) => setForm({ ...form, deporteId: v })}>
                <SelectTrigger><SelectValue placeholder="Selecciona deporte" /></SelectTrigger>
                <SelectContent>
                  {deportes.map((d) => (
                    <SelectItem key={d.id} value={String(d.id)}>{d.nombre}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-2">
              <Label>Sede</Label>
              <Select value={form.sedeId} onValueChange={(v) => setForm({ ...form, sedeId: v })}>
                <SelectTrigger><SelectValue placeholder="Selecciona sede" /></SelectTrigger>
                <SelectContent>
                  {sedes.map((s) => (
                    <SelectItem key={s.id} value={String(s.id)}>{s.nombre}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <Label>Edad mínima</Label>
                <Input type="number" value={form.edadMinima} onChange={(e) => setForm({ ...form, edadMinima: e.target.value })} />
              </div>
              <div className="flex flex-col gap-2">
                <Label>Edad máxima</Label>
                <Input type="number" value={form.edadMaxima} onChange={(e) => setForm({ ...form, edadMaxima: e.target.value })} />
              </div>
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