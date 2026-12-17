import assert from 'node:assert/strict';
import test from 'node:test';
import { crearServicios } from '../dist/componer.js';
import { crearReserva, seSolapan } from '../dist/modulos/reservas/dominio/reserva.js';

const solicitud = { usuarioId: 'U-001', salaId: 'A-101', desde: '2027-03-10T09:00:00Z', hasta: '2027-03-10T10:00:00Z' };

test('el intervalo permite reservas consecutivas y rechaza fechas inexistentes', () => {
  const primera = crearReserva('r1', solicitud);
  const siguiente = crearReserva('r2', { ...solicitud, desde: solicitud.hasta, hasta: '2027-03-10T11:00:00Z' });
  assert.equal(seSolapan(primera, siguiente), false);
  assert.throws(() => crearReserva('r3', { ...solicitud, desde: '2027-02-30T09:00:00Z' }), { codigo: 'FECHA_INVALIDA' });
  assert.throws(() => crearReserva('r4', { ...solicitud, hasta: solicitud.desde }), { codigo: 'INTERVALO_INVALIDO' });
});

test('el flujo valida usuario y sala y registra una confirmación tras guardar', () => {
  const { flujo, notificaciones } = crearServicios();
  assert.throws(() => flujo.ejecutar({ ...solicitud, usuarioId: 'U-002' }), { codigo: 'USUARIO_NO_ACTIVO' });
  assert.throws(() => flujo.ejecutar({ ...solicitud, salaId: 'B-202' }), { codigo: 'SALA_NO_DISPONIBLE' });
  assert.equal(notificaciones.listar().length, 0);
  const reserva = flujo.ejecutar(solicitud);
  assert.equal(reserva.confirmacion, 'registrada');
  assert.throws(() => flujo.ejecutar(solicitud), { codigo: 'SOLAPAMIENTO' });
  assert.equal(notificaciones.listar().length, 1);
  assert.equal(notificaciones.listar()[0].reservaId, reserva.id);
});
