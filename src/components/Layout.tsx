import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { useConfiguracion } from "@/context/ConfiguracionContext";
import {
  Users,
  Wallet,
  ShoppingCart,
  LogOut,
  LayoutDashboard,
  Settings,
  MapPin,
  Trophy,
  Layers,
  TrendingDown,
  BarChart3,
  UserCog,
} from "lucide-react";
import { useTema } from "@/context/TemaContext";
import { Sun, Moon } from "lucide-react";

export default function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { usuario, logout } = useAuth();
  const { config } = useConfiguracion();
  const API_URL = import.meta.env.VITE_API_URL;
  const { tema, alternar } = useTema();

  const esAdmin = usuario?.rol === "ADMIN";

  // Ítems para todos
  const menuComun = [
    { path: "/alumnos", label: "Alumnos", icon: Users },
    { path: "/cobranza", label: "Cobranza", icon: Wallet },
    { path: "/tienda", label: "Tienda", icon: ShoppingCart },
  ];

  // Ítems solo para admin
  const menuAdmin = [
    { path: "/", label: "Panel", icon: LayoutDashboard },
    { path: "/sedes", label: "Sedes", icon: MapPin },
    { path: "/deportes", label: "Deportes", icon: Trophy },
    { path: "/categorias", label: "Categorías", icon: Layers },
    { path: "/egresos", label: "Egresos", icon: TrendingDown },
    { path: "/reportes", label: "Reportes", icon: BarChart3 },
    { path: "/usuarios", label: "Usuarios", icon: UserCog },
  ];

  // El menú final según el rol
  const menuItems = esAdmin ? [...menuAdmin, ...menuComun] : menuComun;

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen flex bg-muted/30">
      {/* Sidebar */}
      <aside className="w-64 bg-sidebar text-sidebar-foreground border-r border-sidebar-border flex flex-col">
        <div className="p-6 border-b">
        <div className="p-6 border-b flex flex-col items-center gap-2">
          {config?.logoUrl ? (
            <img
              src={`${API_URL}/configuracion/logo/${config.logoUrl}`}
              alt="Logo"
              className="h-16 w-16 object-contain"
            />
          ) : null}
          <h1 className="text-lg font-bold tracking-tight text-center">
            {config?.nombreClub || "Academia ERP"}
          </h1>
          <p className="text-xs text-muted-foreground">
            {usuario?.username} · {usuario?.rol}
          </p>
        </div>
        </div>

        <nav className="flex-1 p-3 flex flex-col gap-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const activo = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  activo
                    ? "bg-sidebar-primary text-sidebar-primary-foreground"
                    : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground"
                }`}
              >
                <Icon size={18} />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <button
            onClick={alternar}
            className="w-full flex items-center justify-between px-3 py-2 rounded-md hover:bg-sidebar-accent transition-colors"
          >
            <span className="flex items-center gap-3 text-sm font-medium text-sidebar-foreground/70">
              {tema === "claro" ? <Sun size={18} /> : <Moon size={18} />}
              {tema === "claro" ? "Modo claro" : "Modo oscuro"}
            </span>
            <span
              className={`relative w-11 h-6 rounded-full transition-colors ${
                tema === "oscuro" ? "bg-primary" : "bg-sidebar-foreground/20"
              }`}
            >
              <span
                className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-md transition-transform flex items-center justify-center ${
                  tema === "oscuro" ? "translate-x-5" : "translate-x-0"
                }`}
              >
                {tema === "claro" ? (
                  <Sun size={12} className="text-amber-500" />
                ) : (
                  <Moon size={12} className="text-slate-700" />
                )}
              </span>
            </span>
          </button>

        <div className="p-3 border-t flex flex-col gap-1">
          {esAdmin &&<Link
            to="/configuracion"
            className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
              location.pathname === "/configuracion"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            <Settings size={18} />
            Configuración
          </Link>}
          <Button
            variant="ghost"
            className="w-full justify-start gap-3 text-muted-foreground"
            onClick={handleLogout}
          >
            <LogOut size={18} />
            Cerrar sesión
          </Button>
        </div>
      </aside>

      {/* Contenido principal */}
      <main className="flex-1 p-8 overflow-auto">{children}</main>
    </div>
  );
}

