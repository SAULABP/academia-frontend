import { useState, useEffect } from "react";
import { cobranzaService } from "@/services/cobranzaService";
import type { Cuota, MetodoPago } from "@/types/cobranza";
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
  cuota: Cuota | null;
  onCerrar: () => void;
  onPagado: () => void;
}

const metodos: MetodoPago[] = [
  "EFECTIVO",
  "YAPE",
  "PLIN",
  "TRANSFERENCIA",
  "TARJETA",
];

export default function PagoDialog({ cuota, onCerrar, onPagado }: Props) {
  const [monto, setMonto] = useState(0);
  const [metodoPago, setMetodoPago] = useState<MetodoPago>("EFECTIVO");
  const [error, setError] = useState("");
  const [procesando, setProcesando] = useState(false);

  // Al abrir con una cuota, precargar el monto con el saldo pendiente
  useEffect(() => {
    if (cuota) {
      setMonto(cuota.saldoPendiente);
      setMetodoPago("EFECTIVO");
      setError("");
    }
  }, [cuota]);

  if (!cuota) return null;

  const handlePagar = async () => {
    setError("");
    setProcesando(true);
    try {
      await cobranzaService.registrarPago({
        cuotaId: cuota.id,
        monto,
        metodoPago,
      });
      onPagado();
      onCerrar();
    } catch (err: any) {
      setError(err.response?.data?.mensaje || "No se pudo registrar el pago.");
    } finally {
      setProcesando(false);
    }
  };

  return (
    <Dialog open={!!cuota} onOpenChange={onCerrar}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Registrar pago</DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-4 py-4">
          <div className="rounded-md bg-muted/50 p-4 text-sm">
            <p className="font-medium">{cuota.alumnoNombreCompleto}</p>
            <p className="text-muted-foreground">Periodo: {cuota.periodo}</p>
            <div className="flex justify-between mt-2">
              <span>Total:</span>
              <span>S/ {cuota.montoTotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Pagado:</span>
              <span>S/ {cuota.montoPagado.toFixed(2)}</span>
            </div>
            <div className="flex justify-between font-semibold text-base mt-1">
              <span>Saldo:</span>
              <span>S/ {cuota.saldoPendiente.toFixed(2)}</span>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Label>Monto a pagar (S/)</Label>
            <Input
              type="number"
              value={monto}
              onChange={(e) => setMonto(Number(e.target.value))}
              max={cuota.saldoPendiente}
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label>Método de pago</Label>
            <Select
              value={metodoPago}
              onValueChange={(v) => setMetodoPago(v as MetodoPago)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {metodos.map((m) => (
                  <SelectItem key={m} value={m}>
                    {m}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onCerrar}>
            Cancelar
          </Button>
          <Button onClick={handlePagar} disabled={procesando}>
            {procesando ? "Procesando..." : "Cobrar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}