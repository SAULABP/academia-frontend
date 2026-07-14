import { createContext, useContext, useState, useEffect, type ReactNode } from "react";

type Tema = "claro" | "oscuro";

interface TemaContextType {
  tema: Tema;
  alternar: () => void;
}

const TemaContext = createContext<TemaContextType | undefined>(undefined);

export function TemaProvider({ children }: { children: ReactNode }) {
  const [tema, setTema] = useState<Tema>(() => {
    // Leer preferencia guardada, o usar claro por defecto
    const guardado = localStorage.getItem("tema");
    return (guardado as Tema) || "claro";
  });

  // Aplicar la clase 'dark' al <html> según el tema
  useEffect(() => {
    const raiz = document.documentElement;
    if (tema === "oscuro") {
      raiz.classList.add("dark");
    } else {
      raiz.classList.remove("dark");
    }
    localStorage.setItem("tema", tema);
  }, [tema]);

  const alternar = () => {
    setTema((prev) => (prev === "claro" ? "oscuro" : "claro"));
  };

  return (
    <TemaContext.Provider value={{ tema, alternar }}>
      {children}
    </TemaContext.Provider>
  );
}

export function useTema() {
  const context = useContext(TemaContext);
  if (context === undefined) {
    throw new Error("useTema debe usarse dentro de TemaProvider");
  }
  return context;
}