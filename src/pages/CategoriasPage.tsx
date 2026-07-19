import { useEffect, useState } from "react";
import { categoriaService } from "@/services/categoriaService";
import { deporteService } from "@/services/deporteService";
import { sedeService } from "@/services/sedeService";
import type { Categoria, CategoriaRequest, CategoriaConConteo, AlumnoInscrito } from "@/types/categoria";
import type { Deporte } from "@/types/deporte";
import type { Sede } from "@/types/sede";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Plus, UserMinus, FileSpreadsheet } from "lucide-react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import * as XLSX from "xlsx";


interface FormState {
  nombre: string;
  edadMinima: string;
  edadMaxima: string;
  deporteId: string;
  sedeId: string;
  cupoMaximo: string;
  horario: string;
}

const formVacio: FormState = {
  nombre: "", edadMinima: "", edadMaxima: "", deporteId: "", sedeId: "",
  cupoMaximo: "", horario: "",
};

const colores = ["#2563eb", "#16a34a", "#ea580c", "#7c3aed", "#dc2626", "#0891b2"];

export default function CategoriasPage() {
  const [cards, setCards] = useState<CategoriaConConteo[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [deportes, setDeportes] = useState<Deporte[]>([]);
  const [sedes, setSedes] = useState<Sede[]>([]);
  const [cargando, setCargando] = useState(true);

  const [modal, setModal] = useState(false);
  const [editarId, setEditarId] = useState<number | null>(null);
  const [form, setForm] = useState<FormState>(formVacio);
  const [error, setError] = useState("");
  const [guardando, setGuardando] = useState(false);

  // Modal de inscritos
  const [modalInscritos, setModalInscritos] = useState(false);
  const [categoriaInscritos, setCategoriaInscritos] = useState<CategoriaConConteo | null>(null);
  const [inscritos, setInscritos] = useState<AlumnoInscrito[]>([]);
  const [cargandoInscritos, setCargandoInscritos] = useState(false);

  useEffect(() => {
    cargar();
    deporteService.listar().then(setDeportes).catch(() => {});
    sedeService.listar().then(setSedes).catch(() => {});
  }, []);

  const cargar = async () => {
    try {
      setCargando(true);
      setCategorias(await categoriaService.listar());
      setCards(await categoriaService.listarConConteo());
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

  // Recibe la card, busca la categoría completa para precargar deporte/sede con id
  const abrirEditar = (card: CategoriaConConteo) => {
    const c = categorias.find((cat) => cat.id === card.id);
    if (!c) return;
    setEditarId(c.id);
    setForm({
      nombre: c.nombre,
      edadMinima: c.edadMinima != null ? String(c.edadMinima) : "",
      edadMaxima: c.edadMaxima != null ? String(c.edadMaxima) : "",
      deporteId: String(c.deporte.id),
      sedeId: String(c.sede.id),
      cupoMaximo: c.cupoMaximo != null ? String(c.cupoMaximo) : "",
      horario: c.horario || "",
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
        cupoMaximo: form.cupoMaximo ? Number(form.cupoMaximo) : null,
        horario: form.horario || null,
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

  const eliminar = async (card: CategoriaConConteo) => {
    if (!confirm(`¿Eliminar la categoría "${card.nombre}"?`)) return;
    try {
      await categoriaService.eliminar(card.id);
      cargar();
    } catch (err: any) {
      alert(err.response?.data?.mensaje || "No se pudo eliminar (puede tener alumnos inscritos).");
    }
  };

  // Ver inscritos de una categoría
  const verInscritos = async (card: CategoriaConConteo) => {
    setCategoriaInscritos(card);
    setModalInscritos(true);
    setCargandoInscritos(true);
    try {
      const data = await categoriaService.listarInscritos(card.id);
      setInscritos(data);
    } finally {
      setCargandoInscritos(false);
    }
  };

  const exportarExcel = () => {
    if (!categoriaInscritos) return;

    const cat = categoriaInscritos;

    // Encabezado del archivo: título con categoría · sede · horario
    const titulo = `${cat.nombre} — ${cat.sedeNombre}${cat.horario ? " · " + cat.horario : ""}`;

    // Columnas vacías para marcar días (Día 1 a Día 12)
    const columnasDias = Array.from({ length: 12 }, (_, i) => `Día ${i + 1}`);

    // Fila de cabecera de la tabla
    const cabecera = ["N°", "Nombre completo", "DNI", ...columnasDias];

    // Filas de alumnos
    const filas = inscritos.map((ins, i) => [
      i + 1,
      ins.nombreCompleto,
      ins.dni,
      ...columnasDias.map(() => ""), // celdas vacías para marcar
    ]);

    // Armar la hoja: título, fila vacía, cabecera, filas
    const datos = [
      [titulo],
      [`Total de alumnos: ${inscritos.length}`],
      [], // fila en blanco
      cabecera,
      ...filas,
    ];

    const hoja = XLSX.utils.aoa_to_sheet(datos);

    // Ancho de columnas (para que no salgan apretadas)
    hoja["!cols"] = [
      { wch: 5 },   // N°
      { wch: 30 },  // Nombre
      { wch: 12 },  // DNI
      ...columnasDias.map(() => ({ wch: 6 })), // días angostos
    ];

    // Crear el libro y descargar
    const libro = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(libro, hoja, "Asistencia");

    const nombreArchivo = `Asistencia_${cat.nombre.replace(/\s+/g, "_")}.xlsx`;
    XLSX.writeFile(libro, nombreArchivo);
  };

  // Quitar (desactivar) un alumno de la categoría
  const quitarInscrito = async (ins: AlumnoInscrito) => {
    if (!confirm(`¿Quitar a ${ins.nombreCompleto} de esta categoría?`)) return;
    try {
      await categoriaService.desactivarInscripcion(ins.inscripcionId);
      // recargar inscritos y las cards (para el conteo)
      if (categoriaInscritos) {
        const data = await categoriaService.listarInscritos(categoriaInscritos.id);
        setInscritos(data);
      }
      cargar();
    } catch (err: any) {
      alert(err.response?.data?.mensaje || "No se pudo quitar al alumno.");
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
      ) : cards.length === 0 ? (
        <p className="text-muted-foreground">No hay categorías. Crea la primera.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {cards.map((cat, i) => {
            // Color consistente según la sede
            const sedesUnicas = [...new Set(cards.map((c) => c.sedeNombre))];
            const indiceSede = sedesUnicas.indexOf(cat.sedeNombre);
            const color = colores[indiceSede % colores.length];
            const cupo = cat.cupoMaximo ?? 0;
            const porcentaje = cupo > 0 ? Math.min((cat.alumnosInscritos / cupo) * 100, 100) : 0;
            const lleno = cupo > 0 && cat.alumnosInscritos >= cupo;

            return (
              <div key={cat.id} className="rounded-xl border bg-background overflow-hidden flex flex-col">
                <div className="h-1.5" style={{ backgroundColor: color }} />

                <div className="p-4 flex flex-col gap-3 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-bold text-base">{cat.nombre}</h3>
                    <Badge
                      variant="outline"
                      className={lleno
                        ? "bg-red-100 text-red-700 border-red-200"
                        : "bg-green-100 text-green-700 border-green-200"}
                    >
                      {lleno ? "Lleno" : "Activo"}
                    </Badge>
                  </div>

                  <div className="text-sm text-muted-foreground flex flex-col gap-1">
                    <p>Deporte <span className="text-foreground font-medium">{cat.deporteNombre}</span></p>
                    <p>Sede <span className="text-foreground font-medium">{cat.sedeNombre}</span></p>
                    <p>Edades <span className="text-foreground font-medium">
                      {cat.edadMinima ?? "?"} - {cat.edadMaxima ?? "?"} años
                    </span></p>
                    {cat.horario && (
                      <p>Horario <span className="text-foreground font-medium">{cat.horario}</span></p>
                    )}
                  </div>

                  <div className="mt-1">
                    {cupo > 0 && (
                      <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{ width: `${porcentaje}%`, backgroundColor: color }}
                        />
                      </div>
                    )}
                    <p className="text-xs text-muted-foreground mt-1">
                      {cat.alumnosInscritos}{cupo > 0 ? ` / ${cupo}` : ""} alumnos
                    </p>
                  </div>
                  <div className="flex gap-3 pt-2 mt-auto border-t text-sm">
                    <button onClick={() => verInscritos(cat)} className="text-primary hover:underline pt-2">
                      Ver inscritos
                    </button>
                    <button onClick={() => abrirEditar(cat)} className="text-muted-foreground hover:underline pt-2">
                      Editar
                    </button>
                    <button onClick={() => eliminar(cat)} className="text-destructive hover:underline pt-2">
                      Eliminar
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal crear/editar */}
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
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <Label>Cupo máximo</Label>
                <Input type="number" value={form.cupoMaximo} onChange={(e) => setForm({ ...form, cupoMaximo: e.target.value })} placeholder="25" />
              </div>
              <div className="flex flex-col gap-2">
                <Label>Horario</Label>
                <Input value={form.horario} onChange={(e) => setForm({ ...form, horario: e.target.value })} placeholder="Lun, Mié · 9:00-10:30" />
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

      {/* Modal de inscritos */}
      <Dialog open={modalInscritos} onOpenChange={setModalInscritos}>
        <DialogContent className="max-w-md">
        <DialogHeader>
            <DialogTitle>
              Inscritos en {categoriaInscritos?.nombre}
            </DialogTitle>
          </DialogHeader>

          {inscritos.length > 0 && (
            <div className="flex justify-end">
              <Button variant="outline" size="sm" onClick={exportarExcel} className="gap-2">
                <FileSpreadsheet size={16} />
                Exportar a Excel
              </Button>
            </div>
          )}

          <div className="py-2">
            {cargandoInscritos ? (
              <p className="text-muted-foreground text-center py-6">Cargando...</p>
            ) : inscritos.length === 0 ? (
              <p className="text-muted-foreground text-center py-6">
                No hay alumnos inscritos en esta categoría.
              </p>
            ) : (
              <div className="flex flex-col divide-y">
                {inscritos.map((ins) => (
                  <div key={ins.inscripcionId} className="flex items-center justify-between py-3">
                    <div>
                      <p className="font-medium text-sm">{ins.nombreCompleto}</p>
                      <p className="text-xs text-muted-foreground">DNI: {ins.dni}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => quitarInscrito(ins)}
                      className="gap-1 text-destructive"
                    >
                      <UserMinus size={14} /> Quitar
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}