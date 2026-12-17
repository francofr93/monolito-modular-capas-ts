import type { Confirmacion } from '../dominio/confirmacion.js';

export class RepositorioNotificaciones {
  private readonly registros: Confirmacion[] = [];
  guardar(confirmacion: Confirmacion): void { this.registros.push(confirmacion); }
  listar(): Confirmacion[] { return [...this.registros]; }
}
