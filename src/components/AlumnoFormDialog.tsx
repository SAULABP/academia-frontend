import { useEffect, useState } from "react";
import { alumnoService } from "@/services/alumnoService";
import { sedeService } from "@/services/sedeService";
import { categoriaService } from "@/services/categoriaService";
import type { Alumno, AlumnoRequest } from "@/types/alumno";
import type { Sede } from "@/types/sede";
import type { Categoria } from "@/types/categoria";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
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
  alumnoEditar?: Alumno | null;
}

const formVacio: AlumnoRequest = {
  nombres: "",
  apellidos: "",
  dni: "",
  edad: null,
  telefono: null,
  cuotaMensual: 0,
  apoderadoNombre: null,
  apoderadoTelefono: null,
  sedeId: 0,
  categoriaIds: [],
  fechaInicio: null,  
  montoMatricula: null,
};

export default function AlumnoFormDialog({
  abierto,
  onCerrar,
  onGuardado,
  alumnoEditar,
}: Props) {
  const [form, setForm] = useState<AlumnoRequest>(formVacio);
  const [sedes, setSedes] = useState<Sede[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [error, setError] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [fotoArchivo, setFotoArchivo] = useState<File | null>(null);

  const esEdicion = !!alumnoEditar;

  // Cargar sedes al abrir
  useEffect(() => {
    if (abierto) {
      sedeService
        .listar()
        .then(setSedes)
        .catch(() => {});
    }
  }, [abierto]);

  // Cargar categorías cuando se elige una sede
  useEffect(() => {
    if (form.sedeId) {
      categoriaService
        .listar(form.sedeId)
        .then(setCategorias)
        .catch(() => {});
    } else {
      setCategorias([]);
    }
  }, [form.sedeId]);

  // Si es edición, precargar los datos del alumno
  useEffect(() => {
    if (alumnoEditar) {
      setForm({
        nombres: alumnoEditar.nombres,
        apellidos: alumnoEditar.apellidos,
        dni: alumnoEditar.dni,
        edad: alumnoEditar.edad,
        telefono: alumnoEditar.telefono,
        cuotaMensual: alumnoEditar.cuotaMensual,
        apoderadoNombre: alumnoEditar.apoderadoNombre,
        apoderadoTelefono: alumnoEditar.apoderadoTelefono,
        sedeId: alumnoEditar.sedeId,
        categoriaIds: alumnoEditar.categorias.map((c) => c.id),
        fechaInicio: alumnoEditar.fechaInicio,
        montoMatricula: null,
      });
    } else {
      setForm(formVacio);
    }
  }, [alumnoEditar, abierto]);

  const actualizarCampo = (campo: keyof AlumnoRequest, valor: any) => {
    setForm((prev) => ({ ...prev, [campo]: valor }));
  };

  const toggleCategoria = (categoriaId: number) => {
    setForm((prev) => ({
      ...prev,
      categoriaIds: prev.categoriaIds.includes(categoriaId)
        ? prev.categoriaIds.filter((id) => id !== categoriaId)
        : [...prev.categoriaIds, categoriaId],
    }));
  };

  const handleGuardar = async () => {
    setError("");
    setGuardando(true);
    try {
      let alumnoGuardado: Alumno;

      if (esEdicion && alumnoEditar) {
        alumnoGuardado = await alumnoService.actualizar(alumnoEditar.id, form);
      } else {
        alumnoGuardado = await alumnoService.crear(form);
      }

      // Si eligió una foto, subirla
      if (fotoArchivo) {
        await alumnoService.subirFoto(alumnoGuardado.id, fotoArchivo);
      }

      onGuardado();
      onCerrar();
    } catch (err: any) {
      setError(err.response?.data?.mensaje || "No se pudo guardar el alumno.");
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Dialog open={abierto} onOpenChange={onCerrar}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {esEdicion ? "Editar alumno" : "Nuevo alumno"}
          </DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-4 py-4">
          <div className="flex flex-col gap-2">
            <Label>Nombres</Label>
            <Input
              value={form.nombres}
              onChange={(e) => actualizarCampo("nombres", e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label>Apellidos</Label>
            <Input
              value={form.apellidos}
              onChange={(e) => actualizarCampo("apellidos", e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label>DNI</Label>
            <Input
              value={form.dni}
              onChange={(e) => actualizarCampo("dni", e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label>Edad</Label>
            <Input
              type="number"
              value={form.edad ?? ""}
              onChange={(e) =>
                actualizarCampo(
                  "edad",
                  e.target.value ? Number(e.target.value) : null
                )
              }
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label>Teléfono</Label>
            <Input
              value={form.telefono ?? ""}
              onChange={(e) =>
                actualizarCampo("telefono", e.target.value || null)
              }
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label>Cuota mensual (S/)</Label>
            <Input
              type="number"
              value={form.cuotaMensual}
              onChange={(e) =>
                actualizarCampo("cuotaMensual", Number(e.target.value))
              }
            />
          </div>
          {!esEdicion && (
            <div className="flex flex-col gap-2">
              <Label>Matrícula (opcional)</Label>
              <Input
                type="number"
                value={form.montoMatricula ?? ""}
                onChange={(e) =>
                  actualizarCampo("montoMatricula", e.target.value ? Number(e.target.value) : null)
                }
                placeholder="0.00"
              />
              <p className="text-xs text-muted-foreground">
                Deja vacío o en 0 si no cobras matrícula.
              </p>
            </div>
          )}
          <div className="flex flex-col gap-2">
            <Label>Fecha de inicio</Label>
            <Input
              type="date"
              value={form.fechaInicio ?? ""}
              onChange={(e) => actualizarCampo("fechaInicio", e.target.value || null)}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label>Apoderado</Label>
            <Input
              value={form.apoderadoNombre ?? ""}
              onChange={(e) =>
                actualizarCampo("apoderadoNombre", e.target.value || null)
              }
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label>Tel. apoderado</Label>
            <Input
              value={form.apoderadoTelefono ?? ""}
              onChange={(e) =>
                actualizarCampo("apoderadoTelefono", e.target.value || null)
              }
            />
          </div>

          <div className="flex flex-col gap-2 col-span-2">
            <Label>Sede</Label>
            <Select
              value={form.sedeId ? String(form.sedeId) : ""}
              onValueChange={(v) => actualizarCampo("sedeId", Number(v))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecciona una sede" />
              </SelectTrigger>
              <SelectContent>
                {sedes.map((sede) => (
                  <SelectItem key={sede.id} value={String(sede.id)}>
                    {sede.nombre}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {form.sedeId > 0 && (
            <div className="flex flex-col gap-2 col-span-2">
              <Label>Categorías</Label>
              <div className="flex flex-col gap-2 border rounded-md p-3">
                {categorias.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    No hay categorías en esta sede.
                  </p>
                ) : (
                  categorias.map((cat) => (
                    <div key={cat.id} className="flex items-center gap-2">
                      <Checkbox
                        id={`cat-${cat.id}`}
                        checked={form.categoriaIds.includes(cat.id)}
                        onCheckedChange={() => toggleCategoria(cat.id)}
                      />
                      <label htmlFor={`cat-${cat.id}`} className="text-sm">
                        {cat.nombre}
                      </label>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
          <div className="flex flex-col gap-2 col-span-2">
            <Label>Foto (opcional)</Label>
            <Input
              type="file"
              accept="image/*"
              onChange={(e) =>
                setFotoArchivo(e.target.files ? e.target.files[0] : null)
              }
            />
            {esEdicion && alumnoEditar?.fotoUrl && !fotoArchivo && (
              <p className="text-xs text-muted-foreground">
                Ya tiene foto. Selecciona una nueva para reemplazarla.
              </p>
            )}
          </div>
        </div>

        {error && <p className="text-sm text-destructive">{error}</p>}

        <DialogFooter>
          <Button variant="outline" onClick={onCerrar}>
            Cancelar
          </Button>
          <Button onClick={handleGuardar} disabled={guardando}>
            {guardando ? "Guardando..." : "Guardar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
