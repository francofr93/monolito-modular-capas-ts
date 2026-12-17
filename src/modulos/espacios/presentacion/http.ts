import { Router } from 'express';
import type { ServicioEspacios } from '../index.js';

export function crearHttpEspacios(servicio: ServicioEspacios): Router {
  const router = Router();
  router.get('/', (_req, res) => res.json(servicio.listar()));
  return router;
}
