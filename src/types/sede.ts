export interface Sede {
    id: number;
    nombre: string;
    direccion: string | null;
    telefono: string | null;
  }
  export interface SedeRequest {
    nombre: string;
    direccion: string | null;
    telefono: string | null;
  }