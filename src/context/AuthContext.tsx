import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import apiClient from "@/lib/apiClient";
import type { AuthResponse, Usuario, Rol } from "@/types/auth";

interface AuthContextType {
  usuario: Usuario | null;
  isAuthenticated: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  cargando: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [cargando, setCargando] = useState(true);

  // Al cargar la app, restaurar sesión si hay token guardado
  useEffect(() => {
    const token = localStorage.getItem("token");
    const username = localStorage.getItem("username");
    const rol = localStorage.getItem("rol") as Rol | null;

    if (token && username && rol) {
      setUsuario({ username, rol });
    }
    setCargando(false);
  }, []);

  const login = async (username: string, password: string) => {
    const response = await apiClient.post<AuthResponse>("/auth/login", {
      username,
      password,
    });

    const { token, username: user, rol } = response.data;

    localStorage.setItem("token", token);
    localStorage.setItem("username", user);
    localStorage.setItem("rol", rol);

    setUsuario({ username: user, rol });
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    localStorage.removeItem("rol");
    setUsuario(null);
  };

  return (
    <AuthContext.Provider
      value={{
        usuario,
        isAuthenticated: !!usuario,
        login,
        logout,
        cargando,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// Hook para usar el context fácilmente
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth debe usarse dentro de AuthProvider");
  }
  return context;
}