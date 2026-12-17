import { usuarioActivo, type Usuario } from '../dominio/usuario.js';
import { RepositorioUsuarios } from '../persistencia/repositorio-usuarios.js';

export class ServicioUsuarios {
  private readonly repositorio = new RepositorioUsuarios();

  listar(): Usuario[] { return this.repositorio.listar(); }
  estaActivo(codigo: string): boolean { return usuarioActivo(this.listar(), codigo); }
}
