import { Router, type Express } from 'express';
import { ServicioReservas, type ConfiguracionAlmacenamiento } from './modulos/reservas/index.js';
import { ServicioEspacios } from './modulos/espacios/index.js';
import { ServicioUsuarios } from './modulos/usuarios/index.js';
import { ServicioNotificaciones } from './modulos/notificaciones/index.js';
import { FlujoReserva } from './aplicacion/flujo-reserva.js';
import { crearHttpReservas } from './modulos/reservas/presentacion/http.js';
import { crearHttpUsuarios } from './modulos/usuarios/presentacion/http.js';
import { crearHttpEspacios } from './modulos/espacios/presentacion/http.js';
import { crearHttpNotificaciones } from './modulos/notificaciones/presentacion/http.js';
import { crearAppHttp } from './http-app.js';

export function crearServicios(config: ConfiguracionAlmacenamiento = {}) {
  const espacios = new ServicioEspacios();
  const usuarios = new ServicioUsuarios();
  const notificaciones = new ServicioNotificaciones();
  const reservas = new ServicioReservas(espacios, usuarios, config);
  const flujo = new FlujoReserva(reservas, notificaciones);
  return { espacios, usuarios, notificaciones, reservas, flujo };
}

export function componer(config: ConfiguracionAlmacenamiento = {}): Express {
  const servicios = crearServicios(config);
  const rutas = Router();
  rutas.use('/reservas', crearHttpReservas(servicios.flujo));
  rutas.use('/usuarios', crearHttpUsuarios(servicios.usuarios));
  rutas.use('/salas', crearHttpEspacios(servicios.espacios));
  rutas.use('/notificaciones', crearHttpNotificaciones(servicios.notificaciones));
  return crearAppHttp(rutas);
}
