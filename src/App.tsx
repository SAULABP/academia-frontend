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

function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/sedes" element={<ProtectedRoute><SedesPage /></ProtectedRoute>} />
      <Route path="/deportes" element={<ProtectedRoute><DeportesPage /></ProtectedRoute>} />
      <Route path="/categorias" element={<ProtectedRoute><CategoriasPage /></ProtectedRoute>} />
      <Route path="/egresos" element={<ProtectedRoute><EgresosPage /></ProtectedRoute>} />
      <Route path="/reportes" element={<ProtectedRoute><ReportesPage /></ProtectedRoute>} />
      

      <Route
        path="/"
        element={
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
        }
      />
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
      <Route
        path="/configuracion"
        element={
          <ProtectedRoute>
            <ConfiguracionPage />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

function PanelTemporal() {
  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight">Panel</h1>
      <p className="text-muted-foreground mt-1">
        Bienvenido al sistema de la academia.
      </p>
    </div>
  );
}

export default App;