import type { Usuario } from '../dominio/usuario.js';

export class RepositorioUsuarios {
  private readonly usuarios: Usuario[] = [
    { id: 'U-001', nombre: 'Ana Pérez', activo: true },
    { id: 'U-002', nombre: 'Luis Mora', activo: false }
  ];

  listar(): Usuario[] { return this.usuarios.map(usuario => ({ ...usuario })); }
}
