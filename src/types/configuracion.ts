export interface Configuracion {
    id: number;
    nombreClub: string;
    direccion: string | null;
    telefono: string | null;
    ruc: string | null;
    logoUrl: string | null;
  }
  
  export interface ConfiguracionRequest {
    nombreClub: string;
    direccion: string | null;
    telefono: string | null;
    ruc: string | null;
  }