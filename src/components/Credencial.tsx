import type { Alumno } from "@/types/alumno";
import { useConfiguracion } from "@/context/ConfiguracionContext";

interface Props {
  alumno: Alumno;
  categoriaNombre: string;
  color: string; // color de acento elegido
}

const API_URL = import.meta.env.VITE_API_URL;

export default function Credencial({ alumno, categoriaNombre, color }: Props) {
  const { config } = useConfiguracion();

  return (
    <div
      className="credencial w-105 rounded-xl overflow-hidden shadow-lg bg-white border"
      style={{ fontFamily: "system-ui" }}
    >
      {/* Encabezado con el color de acento */}
      <div
        className="px-4 py-3 flex items-center gap-3 text-white"
        style={{ backgroundColor: color }}
      >
        {config?.logoUrl && (
          <img
            src={`${API_URL}/configuracion/logo/${config.logoUrl}`}
            alt="Logo"
            className="h-12 w-12 object-contain"
          />
        )}
        <div className="leading-tight">
          <p className="font-bold text-sm uppercase tracking-wide">
            {config?.nombreClub || "Academia Deportiva"}
          </p>
          <p className="text-[10px] opacity-90">CREDENCIAL DE ALUMNO</p>
        </div>
      </div>

      {/* Cuerpo: foto + datos */}
      <div className="p-4 flex gap-4">
        <div className="shrink-0">
          {alumno.fotoUrl ? (
            <img
              src={`${API_URL}/alumnos/foto/${alumno.fotoUrl}`}
              alt={alumno.nombres}
              className="w-24 h-28 object-cover rounded-md border"
            />
          ) : (
            <div className="w-24 h-28 rounded-md border bg-gray-100 flex items-center justify-center text-gray-300 text-xs">
              Sin foto
            </div>
          )}
        </div>

        <div className="flex-1 flex flex-col gap-1">
          <p className="text-xs text-gray-500 uppercase">Alumno</p>
          <p className="font-bold text-lg leading-tight">
            {alumno.nombres} {alumno.apellidos}
          </p>

          <div
            className="inline-block w-fit px-3 py-1 rounded-md text-white text-sm font-medium mt-1"
            style={{ backgroundColor: color }}
          >
            {categoriaNombre}
          </div>

          <div className="mt-2 text-xs text-gray-600 flex flex-col gap-0.5">
            <p>DNI: {alumno.dni}</p>
            <p>Código: ALU-{String(alumno.id).padStart(4, "0")}</p>
            <p>Sede: {alumno.sedeNombre}</p>
          </div>
        </div>
      </div>

      {/* Pie con datos del club */}
      <div className="px-4 py-2 bg-gray-50 border-t text-[10px] text-gray-500 text-center">
        {config?.direccion && <span>{config.direccion}</span>}
        {config?.telefono && <span> · Tel. {config.telefono}</span>}
      </div>
    </div>
  );
}