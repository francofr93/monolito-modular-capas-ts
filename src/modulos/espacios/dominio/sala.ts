export interface Sala {
  codigo: string;
  habilitada: boolean;
}

export function salaHabilitada(salas: readonly Sala[], codigo: string): boolean {
  return salas.some(sala => sala.codigo === codigo && sala.habilitada);
}
