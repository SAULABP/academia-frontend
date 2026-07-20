import { useState } from "react";
import { reporteService } from "@/services/reporteService";
import type { ReporteResumen } from "@/types/reporte";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TrendingUp, TrendingDown, Wallet } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
} from "recharts";

export default function ReportesPage() {
  const [periodo, setPeriodo] = useState(() => {
    const hoy = new Date();
    return `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, "0")}`;
  });
  const [reporte, setReporte] = useState<ReporteResumen | null>(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");

  const generar = async () => {
    if (!periodo) {
      setError("Ingresa un periodo (ej. 2026-07).");
      return;
    }
    setError("");
    setCargando(true);
    try {
      const data = await reporteService.resumen(periodo);
      setReporte(data);
    } catch (err: any) {
      setError(err.response?.data?.mensaje || "No se pudo generar el reporte.");
    } finally {
      setCargando(false);
    }
  };

  const gano = reporte ? reporte.balance >= 0 : false;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Reportes</h1>
        <p className="text-muted-foreground">Ingresos vs egresos por mes</p>
      </div>

      {/* Selector de periodo */}
      <div className="flex items-end gap-3">
        <div className="flex flex-col gap-2">
          <Label>Periodo</Label>
          <Input
            type="month"
            value={periodo}
            onChange={(e) => setPeriodo(e.target.value)}
            className="w-48"
          />
        </div>
        <Button onClick={generar} disabled={cargando}>
          {cargando ? "Generando..." : "Generar reporte"}
        </Button>
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      {reporte && (
        <div className="flex flex-col gap-6">
          {/* Tarjetas de resumen */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="border rounded-lg p-5 bg-background flex items-center gap-4">
              <div className="p-3 rounded-full bg-green-100 text-green-700">
                <TrendingUp size={24} />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Ingresos</p>
                <p className="text-2xl font-bold">S/ {reporte.totalIngresos.toFixed(2)}</p>
              </div>
            </div>

            <div className="border rounded-lg p-5 bg-background flex items-center gap-4">
              <div className="p-3 rounded-full bg-red-100 text-red-700">
                <TrendingDown size={24} />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Egresos</p>
                <p className="text-2xl font-bold">S/ {reporte.totalEgresos.toFixed(2)}</p>
              </div>
            </div>

            <div className={`border rounded-lg p-5 flex items-center gap-4 ${gano ? "bg-green-50" : "bg-red-50"}`}>
              <div className={`p-3 rounded-full ${gano ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                <Wallet size={24} />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Balance</p>
                <p className={`text-2xl font-bold ${gano ? "text-green-700" : "text-red-700"}`}>
                  S/ {reporte.balance.toFixed(2)}
                </p>
              </div>
            </div>
          </div>

{/* Desglose de ingresos */}
<div className="border rounded-lg p-5 bg-background">
            <h2 className="font-semibold mb-3">Desglose de ingresos</h2>
            <div className="flex flex-col gap-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Mensualidades</span>
                <span className="font-medium">S/ {reporte.ingresosMensualidad.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Matrículas</span>
                <span className="font-medium">S/ {reporte.ingresosMatricula.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Ventas de tienda</span>
                <span className="font-medium">S/ {reporte.ingresosVentas.toFixed(2)}</span>
              </div>
              <div className="flex justify-between border-t pt-2 mt-1">
                <span className="font-medium">Total ingresos</span>
                <span className="font-bold">S/ {reporte.totalIngresos.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Gráfico de egresos por categoría */}
          {reporte.egresosPorCategoria.length > 0 && (
            <div className="border rounded-lg p-5 bg-background">
              <h2 className="font-semibold mb-4">Egresos por categoría</h2>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={reporte.egresosPorCategoria}>
                  <XAxis dataKey="categoria" fontSize={12} />
                  <YAxis fontSize={12} />
                  <Tooltip formatter={(v) => `S/ ${Number(v).toFixed(2)}`} />
                  <Bar dataKey="total" radius={[4, 4, 0, 0]}>
                    {reporte.egresosPorCategoria.map((_, i) => (
                      <Cell key={i} fill="#dc2626" />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      )}
    </div>
  );
}