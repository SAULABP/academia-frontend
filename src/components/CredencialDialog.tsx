import { useState, useEffect } from "react";
import type { Alumno } from "@/types/alumno";
import Credencial from "@/components/Credencial";
import { Button } from "@/components/ui/button";
import { Printer } from "lucide-react";
import { useConfiguracion } from "@/context/ConfiguracionContext";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface Props {
  alumno: Alumno | null;
  onCerrar: () => void;
}

// Paleta mínima de colores para el carné
const paleta = [
  { nombre: "Verde", valor: "#16a34a" },
  { nombre: "Azul", valor: "#2563eb" },
  { nombre: "Rojo", valor: "#dc2626" },
  { nombre: "Morado", valor: "#7c3aed" },
  { nombre: "Naranja", valor: "#ea580c" },
  { nombre: "Negro", valor: "#1f2937" },
];

export default function CredencialDialog({ alumno, onCerrar }: Props) {
  const [color, setColor] = useState(paleta[0].valor);
  const { config } = useConfiguracion();
  const API_URL = import.meta.env.VITE_API_URL;

  useEffect(() => {
    if (alumno) setColor(paleta[0].valor);
  }, [alumno]);

  if (!alumno) return null;

  const imprimir = async () => {
    if (!alumno) return;

    // Función para convertir una imagen (URL) a base64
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

    // Convertir logo y foto a base64
    const logoBase64 = config?.logoUrl
      ? await aBase64(`${API_URL}/configuracion/logo/${config.logoUrl}`)
      : "";
    const fotoBase64 = alumno.fotoUrl
      ? await aBase64(`${API_URL}/alumnos/foto/${alumno.fotoUrl}`)
      : "";

    // Generar el HTML de un carné
    const carneHTML = (categoriaNombre: string) => `
      <div style="width:420px;border:1px solid #ccc;border-radius:12px;overflow:hidden;font-family:system-ui;margin:0 auto 20px auto;">
      <div style="background:${color};color:white;padding:12px 16px;display:flex;align-items:center;gap:12px;-webkit-print-color-adjust:exact;print-color-adjust:exact;">
          ${logoBase64 ? `<img src="${logoBase64}" style="height:48px;width:48px;object-fit:contain;" />` : ""}
          <div style="line-height:1.1;">
            <p style="font-weight:bold;font-size:13px;text-transform:uppercase;margin:0;">${config?.nombreClub || "Academia"}</p>
            <p style="font-size:10px;opacity:0.9;margin:0;">CREDENCIAL DE ALUMNO</p>
          </div>
        </div>
        <div style="padding:16px;display:flex;gap:16px;">
          ${fotoBase64
            ? `<img src="${fotoBase64}" style="width:96px;height:112px;object-fit:cover;border-radius:6px;border:1px solid #ddd;" />`
            : `<div style="width:96px;height:112px;border-radius:6px;border:1px solid #ddd;background:#f3f4f6;"></div>`}
          <div style="flex:1;">
            <p style="font-size:11px;color:#6b7280;text-transform:uppercase;margin:0;">Alumno</p>
            <p style="font-weight:bold;font-size:18px;margin:2px 0;">${alumno.nombres} ${alumno.apellidos}</p>
            <div style="display:inline-block;background:${color};color:white;padding:4px 12px;border-radius:6px;font-size:14px;font-weight:500;margin-top:4px;-webkit-print-color-adjust:exact;print-color-adjust:exact;">${categoriaNombre}</div>
            <div style="margin-top:8px;font-size:12px;color:#4b5563;line-height:1.5;">
              <p style="margin:0;">DNI: ${alumno.dni}</p>
              <p style="margin:0;">Código: ALU-${String(alumno.id).padStart(4, "0")}</p>
              <p style="margin:0;">Sede: ${alumno.sedeNombre}</p>
            </div>
          </div>
        </div>
        <div style="background:#f9fafb;border-top:1px solid #eee;padding:8px 16px;font-size:10px;color:#6b7280;text-align:center;">
          ${config?.direccion || ""}${config?.telefono ? " · Tel. " + config.telefono : ""}
        </div>
      </div>
    `;

    const carnes = alumno.categorias.map((c) => carneHTML(c.nombre)).join("");

    const ventana = window.open("", "_blank", "width=900,height=700");
    if (!ventana) return;

    ventana.document.write(`
      <!DOCTYPE html>
      <html>
        <head><title>Credenciales</title></head>
        <body style="margin:0;padding:20px;background:white;-webkit-print-color-adjust:exact;print-color-adjust:exact;">
          ${carnes}
          <script>
            window.onload = function() {
              window.print();
              window.close();
            };
          </script>
        </body>
      </html>
    `);
    ventana.document.close();
  };

  const sinCategorias = alumno.categorias.length === 0;

  return (
    <Dialog open={!!alumno} onOpenChange={onCerrar}>
      <DialogContent
        className="max-h-[90vh] overflow-y-auto sm:max-w-[600px]"
        style={{ maxWidth: "600px", width: "600px" }}
      >
        <DialogHeader>
          <DialogTitle>Credencial de {alumno.nombres}</DialogTitle>
        </DialogHeader>

        {/* Paleta de colores (no se imprime) */}
        <div className="no-print flex items-center gap-2 py-2">
          <span className="text-sm text-muted-foreground">Color:</span>
          {paleta.map((c) => (
            <button
              key={c.valor}
              onClick={() => setColor(c.valor)}
              className={`w-7 h-7 rounded-full border-2 transition-transform ${
                color === c.valor
                  ? "border-foreground scale-110"
                  : "border-transparent"
              }`}
              style={{ backgroundColor: c.valor }}
              title={c.nombre}
            />
          ))}
        </div>

        {/* Los carnés: uno por categoría */}
        <div className="area-impresion flex flex-col items-center gap-6 py-4">
          {sinCategorias ? (
            <p className="text-muted-foreground text-sm no-print">
              Este alumno no tiene categorías. Inscríbelo para generar su
              credencial.
            </p>
          ) : (
            alumno.categorias.map((cat) => (
              <Credencial
                key={cat.id}
                alumno={alumno}
                categoriaNombre={cat.nombre}
                color={color}
              />
            ))
          )}
        </div>

        {/* Botón imprimir (no se imprime) */}
        {!sinCategorias && (
          <div className="no-print flex justify-end">
            <Button onClick={imprimir} className="gap-2">
              <Printer size={18} />
              Imprimir
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
