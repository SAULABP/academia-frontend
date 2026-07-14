export interface Categoria {
    id: number;
    nombre: string;
    edadMinima: number | null;
    edadMaxima: number | null;
    deporte: {
      id: number;
      nombre: string;
    };
    sede: {
      id: number;
      nombre: string;
    };
  }

  export interface CategoriaRequest {
    nombre: string;
    edadMinima: number | null;
    edadMaxima: number | null;
    deporte: { id: number };
    sede: { id: number };
  }