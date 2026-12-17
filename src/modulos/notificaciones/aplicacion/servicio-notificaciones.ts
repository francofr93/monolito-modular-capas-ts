import { crearConfirmacion, type Confirmacion } from '../dominio/confirmacion.js';
import { RepositorioNotificaciones } from '../persistencia/repositorio-notificaciones.js';

export class ServicioNotificaciones {
  private readonly repositorio = new RepositorioNotificaciones();

  registrarConfirmacion(reserva: { id: string; usuarioId: string; salaId: string }): Confirmacion {
    const confirmacion = crearConfirmacion(reserva);
    this.repositorio.guardar(confirmacion);
    return confirmacion;
  }

  listar(): Confirmacion[] { return this.repositorio.listar(); }
}
