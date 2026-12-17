export interface SolicitudReserva {
  usuarioId: string;
  salaId: string;
  desde: string;
  hasta: string;
}

export interface Reserva extends SolicitudReserva {
  readonly id: string;
}

export type CodigoErrorReserva = 'USUARIO_INVALIDO' | 'SALA_INVALIDA' | 'FECHA_INVALIDA'
  | 'INTERVALO_INVALIDO' | 'USUARIO_NO_ACTIVO' | 'SALA_NO_DISPONIBLE' | 'SOLAPAMIENTO';

export class ErrorReserva extends Error {
  constructor(readonly codigo: CodigoErrorReserva, mensaje: string) {
    super(mensaje);
    this.name = 'ErrorReserva';
  }
}

function fechaUtc(valor: unknown): number {
  if (typeof valor !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(valor)) {
    throw new ErrorReserva('FECHA_INVALIDA', 'Usa una fecha UTC como 2027-03-10T09:00:00Z.');
  }
  const ms = Date.parse(valor);
  if (!Number.isFinite(ms) || new Date(ms).toISOString() !== valor.replace('Z', '.000Z')) {
    throw new ErrorReserva('FECHA_INVALIDA', 'La fecha no existe.');
  }
  return ms;
}

export function crearReserva(id: string, solicitud: SolicitudReserva): Reserva {
  const { usuarioId, salaId, desde, hasta } = solicitud;
  if (typeof usuarioId !== 'string' || !usuarioId.trim()) {
    throw new ErrorReserva('USUARIO_INVALIDO', 'Indica el código de usuario.');
  }
  if (typeof salaId !== 'string' || !salaId.trim()) {
    throw new ErrorReserva('SALA_INVALIDA', 'Indica el código de sala.');
  }
  if (fechaUtc(desde) >= fechaUtc(hasta)) {
    throw new ErrorReserva('INTERVALO_INVALIDO', 'La hora de fin debe ser posterior al inicio.');
  }
  return Object.freeze({ id, usuarioId: usuarioId.trim(), salaId: salaId.trim(), desde, hasta });
}

export function seSolapan(a: Reserva, b: Reserva): boolean {
  return a.salaId === b.salaId && a.desde < b.hasta && b.desde < a.hasta;
}
