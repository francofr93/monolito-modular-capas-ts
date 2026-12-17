import type { Sala } from '../dominio/sala.js';

export class RepositorioEspacios {
  private readonly salas: Sala[] = [
    { codigo: 'A-101', habilitada: true },
    { codigo: 'B-202', habilitada: false }
  ];

  listar(): Sala[] { return this.salas.map(sala => ({ ...sala })); }
}
