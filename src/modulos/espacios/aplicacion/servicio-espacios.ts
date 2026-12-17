import { salaHabilitada, type Sala } from '../dominio/sala.js';
import { RepositorioEspacios } from '../persistencia/repositorio-espacios.js';

export class ServicioEspacios {
  private readonly repositorio = new RepositorioEspacios();

  listar(): Sala[] { return this.repositorio.listar(); }
  estaHabilitada(codigo: string): boolean { return salaHabilitada(this.listar(), codigo); }
}
