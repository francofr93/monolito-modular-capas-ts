import { crearServicios } from './componer.js';
import { ErrorReserva, type SolicitudReserva } from './modulos/reservas/index.js';

const { flujo, notificaciones } = crearServicios();
const solicitud: SolicitudReserva = {
  usuarioId: 'U-001', salaId: 'A-101', desde: '2027-03-10T09:00:00Z', hasta: '2027-03-10T10:00:00Z'
};
console.log('Reserva creada', flujo.ejecutar(solicitud));
try {
  flujo.ejecutar(solicitud);
} catch (error: unknown) {
  console.log('Segundo intento', error instanceof ErrorReserva ? error.codigo : error);
}
console.log('Confirmaciones', notificaciones.listar());
