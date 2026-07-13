import { useState } from "react";
import { cobranzaService } from "@/services/cobranzaService";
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

interface Props {
  abierto: boolean;
  onCerrar: () => void;
  onGenerado: () => void;
}

export default function GenerarCuotasDialog({
  abierto,
  onCerrar,
  onGenerado,
}: Props) {
  const [periodo, setPeriodo] = useState("");
  const [fechaVencimiento, setFechaVencimiento] = useState("");
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [procesando, setProcesando] = useState(false);

  const handleGenerar = async () => {
    setError("");
    setMensaje("");

    if (!periodo || !fechaVencimiento) {
      setError("Completa el periodo y la fecha de vencimiento.");
      return;
    }

    setProcesando(true);
    try {
      const creadas = await cobranzaService.generarMasivo(
        periodo,
        fechaVencimiento
      );
      setMensaje(`Se generaron ${creadas.length} cuota(s) nueva(s).`);
      onGenerado();
    } catch (err: any) {
      setError(err.response?.data?.mensaje || "No se pudieron generar las cuotas.");
    } finally {
      setProcesando(false);
    }
  };

  return (
    <Dialog open={abierto} onOpenChange={onCerrar}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Generar cuotas del mes</DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-4 py-4">
          <p className="text-sm text-muted-foreground">
            Genera una cuota para todos los alumnos con su cuota mensual. No
            duplica las que ya existan.
          </p>

          <div className="flex flex-col gap-2">
            <Label>Periodo (formato: 2026-07)</Label>
            <Input
              placeholder="2026-07"
              value={periodo}
              onChange={(e) => setPeriodo(e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label>Fecha de vencimiento</Label>
            <Input
              type="date"
              value={fechaVencimiento}
              onChange={(e) => setFechaVencimiento(e.target.value)}
            />
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}
          {mensaje && <p className="text-sm text-green-600">{mensaje}</p>}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onCerrar}>
            Cerrar
          </Button>
          <Button onClick={handleGenerar} disabled={procesando}>
            {procesando ? "Generando..." : "Generar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}