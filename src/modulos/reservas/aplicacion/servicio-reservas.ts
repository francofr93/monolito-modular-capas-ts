import { randomUUID } from 'node:crypto';
import { ServicioEspacios } from '../../espacios/index.js';
import { ServicioUsuarios } from '../../usuarios/index.js';
import { crearReserva, ErrorReserva, type Reserva, type SolicitudReserva } from '../dominio/reserva.js';
import { RepositorioReservas, type ConfiguracionAlmacenamiento } from '../persistencia/repositorio-reservas.js';

export class ServicioReservas {
  private readonly repositorio: RepositorioReservas;

  constructor(
    private readonly espacios: ServicioEspacios,
    private readonly usuarios: ServicioUsuarios,
    config: ConfiguracionAlmacenamiento = {}
  ) {
    this.repositorio = new RepositorioReservas(config);
  }

  reservar(solicitud: SolicitudReserva): Reserva {
    const reserva = crearReserva(randomUUID(), solicitud);
    if (!this.usuarios.estaActivo(reserva.usuarioId)) {
      throw new ErrorReserva('USUARIO_NO_ACTIVO', 'El usuario no existe o está inactivo.');
    }
    if (!this.espacios.estaHabilitada(reserva.salaId)) {
      throw new ErrorReserva('SALA_NO_DISPONIBLE', 'La sala no está habilitada o no existe.');
    }
    if (!this.repositorio.insertarSiLibre(reserva)) {
      throw new ErrorReserva('SOLAPAMIENTO', 'La sala ya está reservada para ese horario.');
    }
    return reserva;
  }
}
