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
    cupoMaximo: number | null;
    horario: string | null;
  }

  export interface CategoriaRequest {
    nombre: string;
    edadMinima: number | null;
    edadMaxima: number | null;
    deporte: { id: number };
    sede: { id: number };
    cupoMaximo: number | null;
  horario: string | null;
  }

  export interface CategoriaConConteo {
    id: number;
    nombre: string;
    edadMinima: number | null;
    edadMaxima: number | null;
    cupoMaximo: number | null;
    horario: string | null;
    deporteNombre: string;
    sedeNombre: string;
    alumnosInscritos: number;
  }
  
  export interface AlumnoInscrito {
    inscripcionId: number;
    alumnoId: number;
    nombreCompleto: string;
    dni: string;
  }