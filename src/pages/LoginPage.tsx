import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { useConfiguracion } from "@/context/ConfiguracionContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Shield } from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL;

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  const { login } = useAuth();
  const { config } = useConfiguracion();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setCargando(true);
    try {
      await login(username, password);
      const rol = localStorage.getItem("rol");
      navigate(rol === "ADMIN" ? "/" : "/cobranza");
    } catch (err: any) {
      setError(
        err.response?.data?.mensaje || "Credenciales incorrectas. Intenta de nuevo."
      );
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Panel izquierdo: color + logo */}
      <div className="hidden md:flex md:w-1/2 bg-primary flex-col items-center justify-center gap-6 text-primary-foreground p-8">
        {config?.logoUrl ? (
          <img
            src={`${API_URL}/configuracion/logo/${config.logoUrl}`}
            alt="Logo"
            className="h-32 w-32 object-contain drop-shadow-lg"
          />
        ) : (
          <div className="h-32 w-32 rounded-full bg-white/20 flex items-center justify-center">
            <Shield size={64} />
          </div>
        )}
        <div className="text-center">
          <h1 className="text-3xl font-bold tracking-tight">
            {config?.nombreClub || "Academia Deportiva"}
          </h1>
          <p className="text-primary-foreground/80 mt-2">
            Sistema de gestión deportiva
          </p>
        </div>
      </div>

      {/* Panel derecho: formulario */}
      <div className="w-full md:w-1/2 flex items-center justify-center p-8 bg-background">
        <div className="w-full max-w-sm flex flex-col gap-6">
          {/* Logo pequeño (solo visible en móvil, donde no hay panel izquierdo) */}
          <div className="md:hidden flex flex-col items-center gap-2">
            {config?.logoUrl && (
              <img
                src={`${API_URL}/configuracion/logo/${config.logoUrl}`}
                alt="Logo"
                className="h-20 w-20 object-contain"
              />
            )}
            <h1 className="text-2xl font-bold">{config?.nombreClub || "Academia"}</h1>
          </div>

          <div>
            <h2 className="text-2xl font-bold tracking-tight">Bienvenido</h2>
            <p className="text-muted-foreground">Ingresa a tu cuenta para continuar</p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="username">Usuario</Label>
              <Input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
                required
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="password">Contraseña</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </div>

            {error && (
              <p className="text-sm text-destructive">{error}</p>
            )}

            <Button type="submit" className="w-full" disabled={cargando}>
              {cargando ? "Ingresando..." : "Ingresar"}
            </Button>
          </form>

          <p className="text-xs text-muted-foreground text-center">
            {config?.nombreClub || "Academia"} · Sistema interno
          </p>
        </div>
      </div>
    </div>
  );
}