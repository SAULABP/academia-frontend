export type Rol = "ADMIN" | "CAJERO";

export interface Usuario {
  id: number;
  username: string;
  rol: Rol;
  activo: boolean;
}

export interface RegistroRequest {
  username: string;
  password: string;
  rol: Rol;
}