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
} from "lucide-react";

const menuItems = [
  { path: "/", label: "Panel", icon: LayoutDashboard },
  { path: "/alumnos", label: "Alumnos", icon: Users },
  { path: "/cobranza", label: "Cobranza", icon: Wallet },
  { path: "/tienda", label: "Tienda", icon: ShoppingCart },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { usuario, logout } = useAuth();
  const { config } = useConfiguracion();
  const API_URL = import.meta.env.VITE_API_URL;

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen flex bg-muted/30">
      {/* Sidebar */}
      <aside className="w-64 bg-background border-r flex flex-col">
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
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <Icon size={18} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t">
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