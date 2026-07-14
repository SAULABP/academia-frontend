import { useEffect, useState } from "react";
import { egresoService } from "@/services/egresoService";
import { sedeService } from "@/services/sedeService";
import type { Egreso, EgresoRequest, CategoriaEgreso } from "@/types/egreso";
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

const categorias: CategoriaEgreso[] = [
  "ALQUILER", "SUELDOS", "SERVICIOS", "MATERIALES", "MANTENIMIENTO", "OTROS",
];

interface FormState {
  concepto: string;
  monto: string;
  fecha: string;
  categoria: CategoriaEgreso;
  sedeId: string;
}

const formVacio: FormState = {
  concepto: "", monto: "", fecha: "", categoria: "ALQUILER", sedeId: "",
};

export default function EgresosPage() {
  const [egresos, setEgresos] = useState<Egreso[]>([]);
  const [sedes, setSedes] = useState<Sede[]>([]);
  const [cargando, setCargando] = useState(true);
  const [modal, setModal] = useState(false);
  const [editarId, setEditarId] = useState<number | null>(null);
  const [form, setForm] = useState<FormState>(formVacio);
  const [error, setError] = useState("");
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    cargar();
    sedeService.listar().then(setSedes).catch(() => {});
  }, []);

  const cargar = async () => {
    try {
      setCargando(true);
      setEgresos(await egresoService.listar());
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

  const abrirEditar = (e: Egreso) => {
    setEditarId(e.id);
    setForm({
      concepto: e.concepto,
      monto: String(e.monto),
      fecha: e.fecha,
      categoria: e.categoria,
      sedeId: e.sede ? String(e.sede.id) : "",
    });
    setError("");
    setModal(true);
  };

  const guardar = async () => {
    setError("");
    if (!form.concepto || !form.monto || !form.fecha) {
      setError("Completa concepto, monto y fecha.");
      return;
    }
    setGuardando(true);
    try {
      const datos: EgresoRequest = {
        concepto: form.concepto,
        monto: Number(form.monto),
        fecha: form.fecha,
        categoria: form.categoria,
        sede: form.sedeId ? { id: Number(form.sedeId) } : null,
      };
      if (editarId) {
        await egresoService.actualizar(editarId, datos);
      } else {
        await egresoService.crear(datos);
      }
      setModal(false);
      cargar();
    } catch (err: any) {
      setError(err.response?.data?.mensaje || "No se pudo guardar el egreso.");
    } finally {
      setGuardando(false);
    }
  };

  const eliminar = async (e: Egreso) => {
    if (!confirm(`¿Eliminar el egreso "${e.concepto}"?`)) return;
    try {
      await egresoService.eliminar(e.id);
      cargar();
    } catch (err: any) {
      alert(err.response?.data?.mensaje || "No se pudo eliminar.");
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Egresos</h1>
          <p className="text-muted-foreground">Gastos de la academia</p>
        </div>
        <Button onClick={abrirNuevo} className="gap-2">
          <Plus size={18} /> Nuevo egreso
        </Button>
      </div>

      {cargando ? (
        <p className="text-muted-foreground">Cargando...</p>
      ) : (
        <div className="rounded-md border bg-background">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Concepto</TableHead>
                <TableHead>Categoría</TableHead>
                <TableHead>Fecha</TableHead>
                <TableHead>Sede</TableHead>
                <TableHead className="text-right">Monto</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {egresos.map((e) => (
                <TableRow key={e.id}>
                  <TableCell className="font-medium">{e.concepto}</TableCell>
                  <TableCell><Badge variant="secondary">{e.categoria}</Badge></TableCell>
                  <TableCell>{e.fecha}</TableCell>
                  <TableCell>{e.sede?.nombre || "—"}</TableCell>
                  <TableCell className="text-right">S/ {e.monto.toFixed(2)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex gap-1 justify-end">
                      <Button variant="ghost" size="sm" onClick={() => abrirEditar(e)} className="gap-1">
                        <Pencil size={14} /> Editar
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => eliminar(e)} className="text-destructive">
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
            <DialogTitle>{editarId ? "Editar egreso" : "Nuevo egreso"}</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-4 py-4">
            <div className="flex flex-col gap-2">
              <Label>Concepto</Label>
              <Input value={form.concepto} onChange={(e) => setForm({ ...form, concepto: e.target.value })} placeholder="Alquiler local Ate" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <Label>Monto (S/)</Label>
                <Input type="number" value={form.monto} onChange={(e) => setForm({ ...form, monto: e.target.value })} />
              </div>
              <div className="flex flex-col gap-2">
                <Label>Fecha</Label>
                <Input type="date" value={form.fecha} onChange={(e) => setForm({ ...form, fecha: e.target.value })} />
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <Label>Categoría</Label>
              <Select value={form.categoria} onValueChange={(v) => setForm({ ...form, categoria: v as CategoriaEgreso })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {categorias.map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-2">
              <Label>Sede (opcional)</Label>
              <Select value={form.sedeId} onValueChange={(v) => setForm({ ...form, sedeId: v })}>
                <SelectTrigger><SelectValue placeholder="Sin sede específica" /></SelectTrigger>
                <SelectContent>
                  {sedes.map((s) => (
                    <SelectItem key={s.id} value={String(s.id)}>{s.nombre}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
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