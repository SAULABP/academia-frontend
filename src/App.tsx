import { Routes, Route } from "react-router-dom";
import LoginPage from "@/pages/LoginPage";
import ProtectedRoute from "@/components/ProtectedRoute";
import AlumnosPage from "@/pages/AlumnosPage";
import CobranzaPage from "@/pages/CobranzaPage";
import TiendaPage from "@/pages/TiendaPage";
function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route
        path="/"
        element={
          <ProtectedRoute>
            <PanelTemporal />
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