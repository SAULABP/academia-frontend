export interface CategoriaResumen {
    id: number;
    nombre: string;
  }
  
  export interface Alumno {
    id: number;
    nombres: string;
    apellidos: string;
    dni: string;
    edad: number | null;
    telefono: string | null;
    fotoUrl: string | null;
    cuotaMensual: number;
    apoderadoNombre: string | null;
    apoderadoTelefono: string | null;
    sedeId: number;
    sedeNombre: string;
    categorias: CategoriaResumen[];
    fechaInicio: string | null;
  }

  export interface AlumnoRequest {
    nombres: string;
    apellidos: string;
    dni: string;
    edad: number | null;
    telefono: string | null;
    cuotaMensual: number;
    apoderadoNombre: string | null;
    apoderadoTelefono: string | null;
    sedeId: number;
    categoriaIds: number[];
    fechaInicio: string | null;
    montoMatricula: number | null;
  }