import { useEffect, useState } from "react";
import { dashboardService } from "@/services/dashboardService";
import type { Dashboard } from "@/types/dashboard";
import { useConfiguracion } from "@/context/ConfiguracionContext";
import { Badge } from "@/components/ui/badge";
import { Users, Wallet, TrendingUp, PiggyBank } from "lucide-react";
import { Link } from "react-router-dom";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";

export default function DashboardPage() {
  const { config } = useConfiguracion();
  const [data, setData] = useState<Dashboard | null>(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    dashboardService.obtener()
      .then(setData)
      .catch(() => {})
      .finally(() => setCargando(false));
  }, []);

  if (cargando) {
    return <p className="text-muted-foreground">Cargando panel...</p>;
  }

  if (!data) {
    return <p className="text-destructive">No se pudo cargar el panel.</p>;
  }

  const ganando = data.balanceMes >= 0;

  const tarjetas = [
    {
      label: "Alumnos",
      valor: data.totalAlumnos,
      icono: Users,
      color: "bg-blue-100 text-blue-700",
      link: "/alumnos",
    },
    {
      label: "Por cobrar",
      valor: `S/ ${data.montoPorCobrar.toFixed(2)}`,
      sub: `${data.cuotasPendientes} cuotas pendientes`,
      icono: Wallet,
      color: "bg-amber-100 text-amber-700",
      link: "/cobranza",
    },
    {
      label: "Ingresos del mes",
      valor: `S/ ${data.ingresosMes.toFixed(2)}`,
      icono: TrendingUp,
      color: "bg-green-100 text-green-700",
      link: "/reportes",
    },
    {
      label: "Balance del mes",
      valor: `S/ ${data.balanceMes.toFixed(2)}`,
      icono: PiggyBank,
      color: ganando ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700",
      link: "/reportes",
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          {config?.nombreClub || "Panel"}
        </h1>
        <p className="text-muted-foreground">Resumen general de la academia</p>
      </div>

      {/* Tarjetas de resumen */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {tarjetas.map((t) => {
          const Icono = t.icono;
          return (
            <Link
              key={t.label}
              to={t.link}
              className="border rounded-xl p-5 bg-background hover:shadow-md transition-shadow flex flex-col gap-3"
            >
              <div className={`w-11 h-11 rounded-full flex items-center justify-center ${t.color}`}>
                <Icono size={22} />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{t.label}</p>
                <p className="text-2xl font-bold">{t.valor}</p>
                {t.sub && <p className="text-xs text-muted-foreground mt-0.5">{t.sub}</p>}
              </div>
            </Link>
          );
        })}
      </div>

      {/* Distribución de alumnos por sede (dona) */}
      {data.alumnosPorSede.length > 0 && (
        <div className="border rounded-xl bg-background p-5">
          <h2 className="font-semibold mb-4">Alumnos por sede</h2>
          <div className="flex flex-col sm:flex-row items-center gap-6">
            {/* La dona con el total al centro */}
            <div className="relative" style={{ width: 200, height: 200 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.alumnosPorSede}
                    dataKey="cantidad"
                    nameKey="sedeNombre"
                    cx="50%"
                    cy="50%"
                    innerRadius={65}
                    outerRadius={95}
                    paddingAngle={2}
                  >
                    {data.alumnosPorSede.map((_, i) => {
                      const colores = ["#2563eb", "#16a34a", "#ea580c", "#7c3aed", "#dc2626", "#0891b2"];
                      return <Cell key={i} fill={colores[i % colores.length]} />;
                    })}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              {/* Total en el centro */}
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-3xl font-bold">{data.totalAlumnos}</span>
                <span className="text-xs text-muted-foreground">alumnos</span>
              </div>
            </div>

            {/* Leyenda */}
            <div className="flex-1 flex flex-col gap-3 w-full">
              {data.alumnosPorSede.map((s, i) => {
                const colores = ["#2563eb", "#16a34a", "#ea580c", "#7c3aed", "#dc2626", "#0891b2"];
                const color = colores[i % colores.length];
                const porcentaje = data.totalAlumnos > 0
                  ? Math.round((s.cantidad / data.totalAlumnos) * 100)
                  : 0;
                return (
                  <div key={s.sedeNombre} className="flex items-center gap-3">
                    <span
                      className="w-3 h-3 rounded-full shrink-0"
                      style={{ backgroundColor: color }}
                    />
                    <span className="text-sm flex-1 truncate">{s.sedeNombre}</span>
                    <span className="text-sm font-medium">{s.cantidad}</span>
                    <span className="text-xs text-muted-foreground w-10 text-right">{porcentaje}%</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Cuotas por vencer */}
      <div className="border rounded-xl bg-background p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold">Próximas cuotas por cobrar</h2>
          <Link to="/cobranza" className="text-sm text-primary hover:underline">
            Ver todas
          </Link>
        </div>

        {data.cuotasPorVencer.length === 0 ? (
          <p className="text-sm text-muted-foreground py-4 text-center">
            No hay cuotas pendientes. ¡Todo al día! 🎉
          </p>
        ) : (
          <div className="flex flex-col divide-y">
            {data.cuotasPorVencer.map((cuota) => (
              <div key={cuota.id} className="flex items-center justify-between py-3">
                <div>
                  <p className="font-medium text-sm">{cuota.alumnoNombreCompleto}</p>
                  <p className="text-xs text-muted-foreground">
                    {cuota.periodo} · vence {cuota.fechaVencimiento}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium">
                    S/ {cuota.saldoPendiente.toFixed(2)}
                  </span>
                  <Badge
                    variant="outline"
                    className={
                      cuota.estado === "VENCIDA"
                        ? "bg-red-100 text-red-800 border-red-200"
                        : cuota.estado === "PARCIAL"
                        ? "bg-blue-100 text-blue-800 border-blue-200"
                        : "bg-amber-100 text-amber-800 border-amber-200"
                    }
                  >
                    {cuota.estado}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}