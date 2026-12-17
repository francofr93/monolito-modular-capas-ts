import { Router } from 'express';
import { ErrorReserva, type CodigoErrorReserva } from '../index.js';
import type { FlujoReserva } from '../../../aplicacion/flujo-reserva.js';

const estados: Partial<Record<CodigoErrorReserva, number>> = {
  SOLAPAMIENTO: 409, SALA_NO_DISPONIBLE: 404, USUARIO_NO_ACTIVO: 403
};

export function crearHttpReservas(flujo: FlujoReserva): Router {
  const router = Router();
  router.post('/', (req, res, next) => {
    const solicitud: unknown = req.body;
    if (!solicitud || typeof solicitud !== 'object' || Array.isArray(solicitud)) {
      res.status(400).json({ error: 'JSON_INVALIDO' });
      return;
    }
    try {
      res.status(201).json(flujo.ejecutar(solicitud as Parameters<FlujoReserva['ejecutar']>[0]));
    } catch (error: unknown) {
      if (error instanceof ErrorReserva) {
        res.status(estados[error.codigo] ?? 400).json({ error: error.codigo, mensaje: error.message });
        return;
      }
      next(error);
    }
  });
  return router;
}
