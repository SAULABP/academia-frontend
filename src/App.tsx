import { Routes, Route } from "react-router-dom";
import LoginPage from "@/pages/LoginPage";
import ProtectedRoute from "@/components/ProtectedRoute";
import AlumnosPage from "@/pages/AlumnosPage";
import CobranzaPage from "@/pages/CobranzaPage";
import TiendaPage from "@/pages/TiendaPage";
import ConfiguracionPage from "@/pages/ConfiguracionPage";
import SedesPage from "@/pages/SedesPage";
import DeportesPage from "@/pages/DeportesPage";
import CategoriasPage from "@/pages/CategoriasPage";
import EgresosPage from "@/pages/EgresosPage";
import ReportesPage from "@/pages/ReportesPage";
import DashboardPage from "@/pages/DashboardPage";
import UsuariosPage from "@/pages/UsuariosPage";

function App() {
  return (
    <Routes>
      {/* Público */}
      <Route path="/login" element={<LoginPage />} />

      {/* Solo ADMIN */}
      <Route
        path="/"
        element={
          <ProtectedRoute soloAdmin>
            <DashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/sedes"
        element={
          <ProtectedRoute soloAdmin>
            <SedesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/deportes"
        element={
          <ProtectedRoute soloAdmin>
            <DeportesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/categorias"
        element={
          <ProtectedRoute soloAdmin>
            <CategoriasPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/egresos"
        element={
          <ProtectedRoute soloAdmin>
            <EgresosPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/reportes"
        element={
          <ProtectedRoute soloAdmin>
            <ReportesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/usuarios"
        element={
          <ProtectedRoute soloAdmin>
            <UsuariosPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/configuracion"
        element={
          <ProtectedRoute soloAdmin>
            <ConfiguracionPage />
          </ProtectedRoute>
        }
      />

      {/* Ambos roles (admin y cajero) */}
      <Route
        path="/alumnos"
        element={
          <ProtectedRoute>
            <AlumnosPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/cobranza"
        element={
          <ProtectedRoute>
            <CobranzaPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/tienda"
        element={
          <ProtectedRoute>
            <TiendaPage />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

export default App;