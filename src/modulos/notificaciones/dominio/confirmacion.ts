export interface Confirmacion {
  id: string;
  tipo: 'RESERVA_CONFIRMADA';
  reservaId: string;
  usuarioId: string;
  salaId: string;
}

export function crearConfirmacion(reserva: { id: string; usuarioId: string; salaId: string }): Confirmacion {
  return Object.freeze({
    id: 'confirmacion-' + reserva.id, tipo: 'RESERVA_CONFIRMADA',
    reservaId: reserva.id, usuarioId: reserva.usuarioId, salaId: reserva.salaId
  });
}
