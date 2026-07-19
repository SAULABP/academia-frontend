import { Navigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import Layout from "@/components/Layout";
import type { ReactNode } from "react";

interface Props {
  children: ReactNode;
  soloAdmin?: boolean;
}

export default function ProtectedRoute({ children, soloAdmin = false }: Props) {
  const { isAuthenticated, usuario, cargando } = useAuth();

  if (cargando) {
    return null;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (soloAdmin && usuario?.rol !== "ADMIN") {
    return <Navigate to="/cobranza" replace />;
  }

  // Envolver la página con el Layout (sidebar + contenido)
  return <Layout>{children}</Layout>;
}