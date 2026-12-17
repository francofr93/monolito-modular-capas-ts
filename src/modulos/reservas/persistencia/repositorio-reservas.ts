import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { seSolapan, type Reserva } from '../dominio/reserva.js';

export interface ConfiguracionAlmacenamiento {
  modo?: string;
  ruta?: string;
}

// Repositorio concreto de la capa de persistencia para un solo proceso.
export class RepositorioReservas {
  private readonly memoria: Reserva[] = [];
  private readonly modo: 'memoria' | 'archivo';
  private readonly ruta: string;

  constructor({ modo = 'memoria', ruta = 'data/reservas.json' }: ConfiguracionAlmacenamiento = {}) {
    if (modo !== 'memoria' && modo !== 'archivo') throw new Error('Modo inválido. Usa memoria o archivo.');
    this.modo = modo;
    this.ruta = ruta;
  }

  insertarSiLibre(reserva: Reserva): boolean {
    const registros = this.modo === 'memoria' ? this.memoria : this.leerArchivo();
    if (registros.some(guardada => seSolapan(guardada, reserva))) return false;
    if (this.modo === 'memoria') {
      this.memoria.push(reserva);
    } else {
      mkdirSync(dirname(this.ruta), { recursive: true });
      const temporal = this.ruta + '.tmp';
      writeFileSync(temporal, JSON.stringify([...registros, reserva], null, 2) + '\n', 'utf8');
      renameSync(temporal, this.ruta);
    }
    return true;
  }

  private leerArchivo(): Reserva[] {
    try {
      const datos: unknown = JSON.parse(readFileSync(this.ruta, 'utf8'));
      if (!Array.isArray(datos)) throw new Error('El archivo de reservas debe contener una lista.');
      return datos as Reserva[];
    } catch (error: unknown) {
      if (error instanceof Error && 'code' in error && error.code === 'ENOENT') return [];
      throw error;
    }
  }
}
