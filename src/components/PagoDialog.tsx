import { useState, useEffect } from "react";
import { cobranzaService } from "@/services/cobranzaService";
import type { Cuota, MetodoPago } from "@/types/cobranza";
import { useConfiguracion } from "@/context/ConfiguracionContext";
import { abrirWhatsApp } from "@/lib/whatsapp";
import IconoWhatsApp from "@/components/IconoWhatsApp";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CheckCircle2, Printer } from "lucide-react";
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
  const { config } = useConfiguracion();
  const [monto, setMonto] = useState(0);
  const [metodoPago, setMetodoPago] = useState<MetodoPago>("EFECTIVO");
  const [error, setError] = useState("");
  const [procesando, setProcesando] = useState(false);
  const [exito, setExito] = useState(false);       // <-- nuevo: estado de éxito
  const [montoPagado, setMontoPagado] = useState(0); // <-- guarda el monto cobrado para el mensaje

  // Al abrir con una cuota, precargar el monto con el saldo pendiente
  useEffect(() => {
    if (cuota) {
      setMonto(cuota.saldoPendiente);
      setMetodoPago("EFECTIVO");
      setError("");
      setExito(false);   // <-- resetear el éxito al abrir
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
      setMontoPagado(monto);   // guardar cuánto se pagó
      setExito(true);          // mostrar pantalla de éxito (no cerrar aún)
      onPagado();              // avisar al padre que recargue
    } catch (err: any) {
      setError(err.response?.data?.mensaje || "No se pudo registrar el pago.");
    } finally {
      setProcesando(false);
    }
  };

  const enviarAgradecimiento = () => {
    const saldoRestante = cuota.saldoPendiente - montoPagado;
    const club = config?.nombreClub || "Academia";
    const alumno = cuota.alumnoNombreCompleto;

    let mensaje: string;

    if (saldoRestante > 0.001) {
      // Pago parcial: aún debe algo
      mensaje =
        `Estimado/a apoderado/a de ${alumno}, ` +
        `hemos recibido su pago de S/ ${montoPagado.toFixed(2)} ` +
        `por la cuota de ${cuota.periodo}. ` +
        `Queda un saldo pendiente de S/ ${saldoRestante.toFixed(2)}. ` +
        `¡Gracias! — ${club}`;
    } else if (cuota.estado === "VENCIDA") {
      // Pago completo pero la cuota estaba vencida: sin "puntualidad"
      mensaje =
        `Estimado/a apoderado/a de ${alumno}, ` +
        `hemos recibido su pago de S/ ${montoPagado.toFixed(2)} ` +
        `por la cuota de ${cuota.periodo}. ` +
        `¡Muchas gracias! — ${club}`;
    } else {
      // Pago completo y a tiempo
      mensaje =
        `Estimado/a apoderado/a de ${alumno}, ` +
        `hemos recibido su pago de S/ ${montoPagado.toFixed(2)} ` +
        `por la cuota de ${cuota.periodo}. ` +
        `¡Gracias por su puntualidad! — ${club}`;
    }

    abrirWhatsApp(cuota.apoderadoTelefono, mensaje);
  };
  const imprimirTicket = async () => {
    const saldoRestante = cuota.saldoPendiente - montoPagado;
    const club = config?.nombreClub || "Academia";
    const fecha = new Date().toLocaleString("es-PE", {
      day: "2-digit", month: "2-digit", year: "numeric",
      hour: "2-digit", minute: "2-digit",
    });

    // Convertir el logo a base64 (misma técnica que los carnés)
    const aBase64 = async (url: string): Promise<string> => {
      try {
        const res = await fetch(url);
        const blob = await res.blob();
        return await new Promise((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result as string);
          reader.readAsDataURL(blob);
        });
      } catch {
        return "";
      }
    };

    const logoBase64 = config?.logoUrl
      ? await aBase64(`${import.meta.env.VITE_API_URL}/configuracion/logo/${config.logoUrl}`)
      : "";

    const ventana = window.open("", "_blank", "width=400,height=600");
    if (!ventana) return;

    ventana.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Comprobante de pago</title>
          <style>
            body {
              font-family: 'Courier New', monospace;
              margin: 0;
              padding: 20px;
              display: flex;
              justify-content: center;
            }
            .ticket {
              width: 300px;
              border: 1px dashed #999;
              padding: 20px;
              font-size: 13px;
            }
            .center { text-align: center; }
            .bold { font-weight: bold; }
            .linea { border-top: 1px dashed #999; margin: 10px 0; }
            .fila { display: flex; justify-content: space-between; margin: 4px 0; }
            .total { font-size: 16px; font-weight: bold; }
            h2 { margin: 4px 0; font-size: 16px; }
            p { margin: 2px 0; }
            .logo { width: 70px; height: 70px; object-fit: contain; margin-bottom: 6px; }
          </style>
        </head>
        <body>
          <div class="ticket">
            <div class="center">
              ${logoBase64 ? `<img src="${logoBase64}" class="logo" />` : ""}
              <h2>${club}</h2>
              <p>COMPROBANTE DE PAGO</p>
              <p>${fecha}</p>
            </div>
            <div class="linea"></div>
            <p><span class="bold">Alumno:</span> ${cuota.alumnoNombreCompleto}</p>
            <p><span class="bold">Concepto:</span> ${cuota.tipo === "MATRICULA" ? "Matrícula" : "Cuota"} ${cuota.periodo}</p>
            <div class="linea"></div>
            <div class="fila">
              <span>Monto pagado:</span>
              <span class="bold">S/ ${montoPagado.toFixed(2)}</span>
            </div>
            <div class="fila">
              <span>Método:</span>
              <span>${metodoPago}</span>
            </div>
            ${saldoRestante > 0.001 ? `
              <div class="fila">
                <span>Saldo pendiente:</span>
                <span>S/ ${saldoRestante.toFixed(2)}</span>
              </div>
            ` : `
              <div class="fila total">
                <span>PAGADO</span>
                <span>✓</span>
              </div>
            `}
            <div class="linea"></div>
            <div class="center">
              <p>¡Gracias por su pago!</p>
              ${config?.telefono ? `<p>${config.telefono}</p>` : ""}
            </div>
          </div>
          <script>
            window.onload = function() {
              setTimeout(function() { window.print(); window.close(); }, 200);
            };
          </script>
        </body>
      </html>
    `);
    ventana.document.close();
  };

  const cerrarTodo = () => {
    setExito(false);
    onCerrar();
  };

  return (
    <Dialog open={!!cuota} onOpenChange={cerrarTodo}>
      <DialogContent className="max-w-md">
        {exito ? (
          // ===== Pantalla de éxito con opción de agradecer =====
          <>
            <DialogHeader>
              <DialogTitle>Pago registrado</DialogTitle>
            </DialogHeader>
            <div className="flex flex-col items-center gap-3 py-6 text-center">
              <CheckCircle2 size={48} className="text-green-600" />
              <div>
                <p className="font-medium">
                  Se registró el pago de S/ {montoPagado.toFixed(2)}
                </p>
                <p className="text-sm text-muted-foreground">
                  {cuota.alumnoNombreCompleto} · {cuota.periodo}
                </p>
              </div>
            </div>
            <DialogFooter className="flex-col sm:flex-row gap-2">
              <Button variant="outline" onClick={cerrarTodo} className="w-full sm:w-auto">
                Cerrar
              </Button>
              <Button variant="outline" onClick={imprimirTicket} className="w-full sm:w-auto gap-2">
                <Printer size={16} />
                Imprimir ticket
              </Button>
              <Button
                onClick={enviarAgradecimiento}
                className="w-full sm:w-auto gap-2 bg-green-600 hover:bg-green-700"
              >
                <IconoWhatsApp size={16} />
                Agradecer
              </Button>
            </DialogFooter>
          </>
        ) : (
          // ===== Formulario de cobro (lo de siempre) =====
          <>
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
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}