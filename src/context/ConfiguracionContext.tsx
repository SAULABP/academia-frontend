import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import { configuracionService } from "@/services/configuracionService";
import type { Configuracion } from "@/types/configuracion";

interface ConfiguracionContextType {
  config: Configuracion | null;
  recargar: () => Promise<void>;
}

const ConfiguracionContext = createContext<ConfiguracionContextType | undefined>(undefined);

export function ConfiguracionProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState<Configuracion | null>(null);

  const recargar = async () => {
    try {
      const data = await configuracionService.obtener();
      setConfig(data);
    } catch {
      // Si falla (ej. sin sesión), config queda null; se recargará al loguear
    }
  };

  useEffect(() => {
    recargar();
  }, []);

  return (
    <ConfiguracionContext.Provider value={{ config, recargar }}>
      {children}
    </ConfiguracionContext.Provider>
  );
}

export function useConfiguracion() {
  const context = useContext(ConfiguracionContext);
  if (context === undefined) {
    throw new Error("useConfiguracion debe usarse dentro de ConfiguracionProvider");
  }
  return context;
}