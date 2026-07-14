import { useState, useEffect } from "react";
import { useConfiguracion } from "@/context/ConfiguracionContext";
import { configuracionService } from "@/services/configuracionService";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const API_URL = import.meta.env.VITE_API_URL;

export default function ConfiguracionPage() {
  const { config, recargar } = useConfiguracion();

  const [nombreClub, setNombreClub] = useState("");
  const [direccion, setDireccion] = useState("");
  const [telefono, setTelefono] = useState("");
  const [ruc, setRuc] = useState("");
  const [logoArchivo, setLogoArchivo] = useState<File | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");

  // Precargar los datos actuales
  useEffect(() => {
    if (config) {
      setNombreClub(config.nombreClub || "");
      setDireccion(config.direccion || "");
      setTelefono(config.telefono || "");
      setRuc(config.ruc || "");
    }
  }, [config]);

  const handleGuardar = async () => {
    setError("");
    setMensaje("");
    setGuardando(true);
    try {
      // 1. Actualizar los datos
      await configuracionService.actualizar({
        nombreClub,
        direccion: direccion || null,
        telefono: telefono || null,
        ruc: ruc || null,
      });

      // 2. Si eligió logo nuevo, subirlo
      if (logoArchivo) {
        await configuracionService.subirLogo(logoArchivo);
        setLogoArchivo(null);
      }

      // 3. Recargar el contexto (para que el sidebar se actualice)
      await recargar();
      setMensaje("Configuración guardada correctamente.");
    } catch (err: any) {
      setError(err.response?.data?.mensaje || "No se pudo guardar la configuración.");
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 max-w-2xl">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Configuración</h1>
        <p className="text-muted-foreground">Datos e identidad de la academia</p>
      </div>

      {/* Logo actual */}
      <div className="flex items-center gap-4 p-4 border rounded-lg bg-background">
        {config?.logoUrl ? (
          <img
            src={`${API_URL}/configuracion/logo/${config.logoUrl}`}
            alt="Logo"
            className="h-20 w-20 object-contain"
          />
        ) : (
          <div className="h-20 w-20 rounded bg-muted flex items-center justify-center text-muted-foreground text-xs">
            Sin logo
          </div>
        )}
        <div className="flex flex-col gap-2">
          <Label>Logo del club (PNG recomendado)</Label>
          <Input
            type="file"
            accept="image/*"
            onChange={(e) => setLogoArchivo(e.target.files ? e.target.files[0] : null)}
          />
        </div>
      </div>

      {/* Datos del club */}
      <div className="flex flex-col gap-4 p-4 border rounded-lg bg-background">
        <div className="flex flex-col gap-2">
          <Label>Nombre del club</Label>
          <Input value={nombreClub} onChange={(e) => setNombreClub(e.target.value)} />
        </div>
        <div className="flex flex-col gap-2">
          <Label>Dirección</Label>
          <Input value={direccion} onChange={(e) => setDireccion(e.target.value)} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-2">
            <Label>Teléfono</Label>
            <Input value={telefono} onChange={(e) => setTelefono(e.target.value)} />
          </div>
          <div className="flex flex-col gap-2">
            <Label>RUC</Label>
            <Input value={ruc} onChange={(e) => setRuc(e.target.value)} />
          </div>
        </div>
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}
      {mensaje && <p className="text-sm text-green-600">{mensaje}</p>}

      <div>
        <Button onClick={handleGuardar} disabled={guardando}>
          {guardando ? "Guardando..." : "Guardar cambios"}
        </Button>
      </div>
    </div>
  );
}