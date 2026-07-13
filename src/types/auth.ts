export type Rol = "ADMIN" | "CAJERO";

export interface AuthResponse {
  token: string;
  username: string;
  rol: Rol;
}

export interface Usuario {
  username: string;
  rol: Rol;
}