import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "@/context/AuthContext";
import { ConfiguracionProvider } from "@/context/ConfiguracionContext";
import { TemaProvider } from "@/context/TemaContext";
import App from "./App.tsx";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <TemaProvider>
      <BrowserRouter>
        <AuthProvider>
          <ConfiguracionProvider>
            <App />
          </ConfiguracionProvider>
        </AuthProvider>
      </BrowserRouter>
    </TemaProvider>
  </StrictMode>
);