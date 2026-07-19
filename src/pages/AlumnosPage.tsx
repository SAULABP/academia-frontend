import { useEffect, useState } from "react";
import { alumnoService } from "@/services/alumnoService";
import type { Alumno } from "@/types/alumno";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Plus, Pencil } from "lucide-react";
import AlumnoFormDialog from "@/components/AlumnoFormDialog";
import CredencialDialog from "@/components/CredencialDialog";
import { CreditCard } from "lucide-react";
import { deporteService } from "@/services/deporteService";
import { categoriaService } from "@/services/categoriaService";
import type { Deporte } from "@/types/deporte";
import type { Categoria } from "@/types/categoria";
import HistorialAlumnoDialog from "@/components/HistorialAlumnoDialog";
import { Receipt } from "lucide-react";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Trash2 } from "lucide-react";

export default function AlumnosPage() {
  const [alumnos, setAlumnos] = useState<Alumno[]>([]);
  const [busqueda, setBusqueda] = useState("");
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  const [modalAbierto, setModalAbierto] = useState(false);
  const [alumnoEditar, setAlumnoEditar] = useState<Alumno | null>(null);
  const [alumnoCredencial, setAlumnoCredencial] = useState<Alumno | null>(null);
  const [deportes, setDeportes] = useState<Deporte[]>([]);
  const [categoriasDeporte, setCategoriasDeporte] = useState<Categoria[]>([]);
  const [deporteFiltro, setDeporteFiltro] = useState<string>("TODOS");
  const [categoriaFiltro, setCategoriaFiltro] = useState<string>("TODAS");
  const [alumnoHistorial, setAlumnoHistorial] = useState<Alumno | null>(null);  

  useEffect(() => {
    cargarAlumnos();
    deporteService.listar().then(setDeportes).catch(() => {});
  }, []);

  useEffect(() => {
    if (deporteFiltro !== "TODOS") {
      categoriaService.listar().then((cats) => {
        // filtrar solo las categorías del deporte elegido
        setCategoriasDeporte(
          cats.filter((c) => String(c.deporte.id) === deporteFiltro)
        );
      });
    } else {
      setCategoriasDeporte([]);
    }
    setCategoriaFiltro("TODAS"); // resetear categoría al cambiar deporte
  }, [deporteFiltro]);

  const cargarAlumnos = async () => {
    try {
      setCargando(true);
      const data = await alumnoService.listar();
      setAlumnos(data);
    } catch (err) {
      setError("No se pudieron cargar los alumnos.");
    } finally {
      setCargando(false);
    }
  };

  const abrirNuevo = () => {
    setAlumnoEditar(null);
    setModalAbierto(true);
  };

  const abrirEditar = (alumno: Alumno) => {
    setAlumnoEditar(alumno);
    setModalAbierto(true);
  };

  const eliminarAlumno = async (alumno: Alumno) => {
    if (!confirm(`¿Eliminar a ${alumno.nombres} ${alumno.apellidos}? Esta acción no se puede deshacer.`)) return;
    try {
      await alumnoService.eliminar(alumno.id);
      cargarAlumnos();
    } catch (err: any) {
      alert(
        err.response?.data?.mensaje ||
        "No se pudo eliminar. El alumno puede tener cuotas o inscripciones asociadas."
      );
    }
  };

  const alumnosFiltrados = alumnos.filter((a) => {
    const texto = busqueda.toLowerCase();
    const coincideTexto =
      a.nombres.toLowerCase().includes(texto) ||
      a.apellidos.toLowerCase().includes(texto) ||
      a.dni.includes(texto);

    // Filtro por categoría específica
    const coincideCategoria =
      categoriaFiltro === "TODAS" ||
      a.categorias.some((c) => String(c.id) === categoriaFiltro);

    // Filtro por deporte: el alumno tiene alguna categoría de ese deporte
    const coincideDeporte =
      deporteFiltro === "TODOS" ||
      a.categorias.some((c) =>
        categoriasDeporte.some((cd) => cd.id === c.id)
      );

    return coincideTexto && coincideCategoria && coincideDeporte;
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Alumnos</h1>
          <p className="text-muted-foreground">
            Gestión de alumnos de la academia
          </p>
        </div>
        <Button onClick={abrirNuevo} className="gap-2">
          <Plus size={18} />
          Nuevo alumno
        </Button>
      </div>

      <div className="flex gap-2 flex-wrap items-center">
        <Input
          placeholder="Buscar por nombre, apellido o DNI..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          className="max-w-sm"
        />

        <Select value={deporteFiltro} onValueChange={setDeporteFiltro}>
          <SelectTrigger className="w-44">
            <SelectValue placeholder="Deporte" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="TODOS">Todos los deportes</SelectItem>
            {deportes.map((d) => (
              <SelectItem key={d.id} value={String(d.id)}>{d.nombre}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        {deporteFiltro !== "TODOS" && (
          <Select value={categoriaFiltro} onValueChange={setCategoriaFiltro}>
            <SelectTrigger className="w-44">
              <SelectValue placeholder="Categoría" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="TODAS">Todas las categorías</SelectItem>
              {categoriasDeporte.map((c) => (
                <SelectItem key={c.id} value={String(c.id)}>{c.nombre}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>

      {cargando && <p className="text-muted-foreground">Cargando alumnos...</p>}
      {error && <p className="text-destructive">{error}</p>}

      {!cargando && !error && (
        <div className="rounded-md border bg-background">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nombre</TableHead>
                <TableHead>DNI</TableHead>
                <TableHead>Edad</TableHead>
                <TableHead>Sede</TableHead>
                <TableHead>Categorías</TableHead>
                <TableHead className="text-right">Cuota</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {alumnosFiltrados.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center text-muted-foreground py-8">
                    No hay alumnos que mostrar.
                  </TableCell>
                </TableRow>
              ) : (
                alumnosFiltrados.map((alumno) => (
                  <TableRow key={alumno.id}>
                    <TableCell className="font-medium">
                      {alumno.nombres} {alumno.apellidos}
                    </TableCell>
                    <TableCell>{alumno.dni}</TableCell>
                    <TableCell>{alumno.edad ?? "—"}</TableCell>
                    <TableCell>{alumno.sedeNombre}</TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {alumno.categorias.map((cat) => (
                          <Badge key={cat.id} variant="secondary">
                            {cat.nombre}
                          </Badge>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      S/ {alumno.cuotaMensual.toFixed(2)}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex gap-1 justify-end">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => abrirEditar(alumno)}
                          className="gap-1"
                        >
                          <Pencil size={14} />
                          Editar
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setAlumnoCredencial(alumno)}
                          className="gap-1"
                        >
                          <CreditCard size={14} />
                          Carné
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => eliminarAlumno(alumno)}
                          className="gap-1 text-destructive"
                        >
                          <Trash2 size={14} />
                          Eliminar
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setAlumnoHistorial(alumno)}
                          className="gap-1"
                        >
                          <Receipt size={14} />
                          Historial
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      )}

      <AlumnoFormDialog
        abierto={modalAbierto}
        onCerrar={() => setModalAbierto(false)}
        onGuardado={cargarAlumnos}
        alumnoEditar={alumnoEditar}
      />
      <CredencialDialog
        alumno={alumnoCredencial}
        onCerrar={() => setAlumnoCredencial(null)}
      />
      <HistorialAlumnoDialog
        alumno={alumnoHistorial}
        onCerrar={() => setAlumnoHistorial(null)}
      />
    </div>
  );
}