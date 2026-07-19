import { useEffect, useState } from "react";
import { cobranzaService } from "@/services/cobranzaService";
import type { Cuota, EstadoCuota } from "@/types/cobranza";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import PagoDialog from "@/components/PagoDialog";
import GenerarCuotasDialog from "@/components/GenerarCuotasDialog";
import AlumnoCombobox from "@/components/AlumnoCombobox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { alumnoService } from "@/services/alumnoService";
import type { Alumno } from "@/types/alumno";
import { abrirWhatsApp } from "@/lib/whatsapp";
import { useConfiguracion } from "@/context/ConfiguracionContext";
import IconoWhatsApp from "@/components/IconoWhatsApp";

// Colores de badge según el estado
const estadoBadge: Record<EstadoCuota, { label: string; clase: string }> = {
  PENDIENTE: { label: "Pendiente", clase: "bg-yellow-100 text-yellow-800 border-yellow-200" },
  PARCIAL: { label: "Parcial", clase: "bg-blue-100 text-blue-800 border-blue-200" },
  PAGADA: { label: "Pagada", clase: "bg-green-100 text-green-800 border-green-200" },
  VENCIDA: { label: "Vencida", clase: "bg-red-100 text-red-800 border-red-200" },
};


export default function CobranzaPage() {
  const [cuotas, setCuotas] = useState<Cuota[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [cuotaPago, setCuotaPago] = useState<Cuota | null>(null);
  const [filtroEstado, setFiltroEstado] = useState<EstadoCuota | "TODAS">("TODAS");
  const [modalGenerar, setModalGenerar] = useState(false);
  const [alumnos, setAlumnos] = useState<Alumno[]>([]);
  const [alumnoFiltro, setAlumnoFiltro] = useState<string>("TODOS");
  const { config } = useConfiguracion();

  useEffect(() => {
    cargarCuotas();
    alumnoService.listar().then(setAlumnos).catch(() => {});
  }, []);

  const cargarCuotas = async (alumnoId?: number) => {
    try {
      setCargando(true);
      const data = await cobranzaService.listar(
        alumnoId ? { alumnoId } : undefined
      );
      setCuotas(data);
    } catch (err) {
      setError("No se pudieron cargar las cuotas.");
    } finally {
      setCargando(false);
    }
  };
  const cambiarAlumno = (valor: string) => {
    setAlumnoFiltro(valor);
    if (valor === "TODOS") {
      cargarCuotas();
    } else {
      cargarCuotas(Number(valor));
    }
  };
  const recordarDeuda = (cuota: Cuota) => {
    const mensaje =
      `Estimado/a apoderado/a de ${cuota.alumnoNombreCompleto}, ` +
      `le recordamos que tiene un saldo pendiente de S/ ${cuota.saldoPendiente.toFixed(2)} ` +
      `por la cuota de ${cuota.periodo}` +
      (cuota.estado === "VENCIDA" ? " (vencida)" : "") +
      `. Agradecemos su pronto pago. — ${config?.nombreClub || "Academia"}`;

    abrirWhatsApp(cuota.apoderadoTelefono, mensaje);
  };
  

  const cuotasFiltradas =
    filtroEstado === "TODAS"
      ? cuotas
      : cuotas.filter((c) => c.estado === filtroEstado);

  const estados: (EstadoCuota | "TODAS")[] = [
    "TODAS",
    "PENDIENTE",
    "PARCIAL",
    "VENCIDA",
    "PAGADA",
  ];

  return (
    <div className="flex flex-col gap-6">
<div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Cobranza</h1>
          <p className="text-muted-foreground">Cuotas y pagos de los alumnos</p>
        </div>
        <Button onClick={() => setModalGenerar(true)}>
          Generar cuotas del mes
        </Button>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-sm text-muted-foreground">Alumno:</span>
        <AlumnoCombobox
          alumnos={alumnos}
          valorSeleccionado={alumnoFiltro}
          onSeleccionar={cambiarAlumno}
        />
      </div>

      {/* Filtros por estado */}
      <div className="flex gap-2 flex-wrap">
        {estados.map((e) => (
          <Button
            key={e}
            variant={filtroEstado === e ? "default" : "outline"}
            size="sm"
            onClick={() => setFiltroEstado(e)}
          >
            {e === "TODAS" ? "Todas" : estadoBadge[e as EstadoCuota].label}
          </Button>
        ))}
      </div>

      {cargando && <p className="text-muted-foreground">Cargando cuotas...</p>}
      {error && <p className="text-destructive">{error}</p>}

      {!cargando && !error && (
        <div className="rounded-md border bg-background">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Alumno</TableHead>
                <TableHead>Periodo</TableHead>
                <TableHead>Vence</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead className="text-right">Saldo</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead className="text-right">Acción</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {cuotasFiltradas.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center text-muted-foreground py-8">
                    No hay cuotas que mostrar.
                  </TableCell>
                </TableRow>
              ) : (
                cuotasFiltradas.map((cuota) => (
                  <TableRow key={cuota.id}>
                    <TableCell className="font-medium">
                      {cuota.alumnoNombreCompleto}
                    </TableCell>
                    <TableCell>{cuota.periodo}</TableCell>
                    <TableCell>{cuota.fechaVencimiento}</TableCell>
                    <TableCell className="text-right">
                      S/ {cuota.montoTotal.toFixed(2)}
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      S/ {cuota.saldoPendiente.toFixed(2)}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={estadoBadge[cuota.estado].clase}
                      >
                        {estadoBadge[cuota.estado].label}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      {cuota.estado !== "PAGADA" && (
                        <Button
                          size="sm"
                          onClick={() => setCuotaPago(cuota)}
                        >
                          Cobrar
                        </Button>
                      )}
                      {cuota.estado !== "PAGADA" && (
                        <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => recordarDeuda(cuota)}
                        className="gap-1 text-green-600"
                      >
                        <IconoWhatsApp size={14} />
                        Recordar
                      </Button>
                    )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      )}

      <PagoDialog
        cuota={cuotaPago}
        onCerrar={() => setCuotaPago(null)}
        onPagado={cargarCuotas}
      />
      <GenerarCuotasDialog
        abierto={modalGenerar}
        onCerrar={() => setModalGenerar(false)}
        onGenerado={cargarCuotas}
      />
    </div>
  );
}