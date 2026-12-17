export interface Usuario {
  id: string;
  nombre: string;
  activo: boolean;
}

export function usuarioActivo(usuarios: readonly Usuario[], codigo: string): boolean {
  return usuarios.some(usuario => usuario.id === codigo && usuario.activo);
}
