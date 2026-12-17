import { Router } from 'express';
import type { ServicioUsuarios } from '../index.js';

export function crearHttpUsuarios(servicio: ServicioUsuarios): Router {
  const router = Router();
  router.get('/', (_req, res) => res.json(servicio.listar()));
  return router;
}
