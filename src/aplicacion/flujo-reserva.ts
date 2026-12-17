import { ServicioReservas, type SolicitudReserva, type Reserva } from '../modulos/reservas/index.js';
import { ServicioNotificaciones } from '../modulos/notificaciones/index.js';

export type ReservaConConfirmacion = Reserva & { confirmacion: 'registrada' | 'no_registrada' };

export class FlujoReserva {
  constructor(
    private readonly reservas: ServicioReservas,
    private readonly notificaciones: ServicioNotificaciones
  ) {}

  ejecutar(solicitud: SolicitudReserva): ReservaConConfirmacion {
    const reserva = this.reservas.reservar(solicitud);
    try {
      this.notificaciones.registrarConfirmacion(reserva);
      return { ...reserva, confirmacion: 'registrada' };
    } catch {
      return { ...reserva, confirmacion: 'no_registrada' };
    }
  }
}
