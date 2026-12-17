import { Router } from 'express';
import type { ServicioNotificaciones } from '../index.js';

export function crearHttpNotificaciones(servicio: ServicioNotificaciones): Router {
  const router = Router();
  router.get('/', (_req, res) => res.json(servicio.listar()));
  return router;
}
