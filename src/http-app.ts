import express, { type ErrorRequestHandler, type Router, type Express } from 'express';

const manejarError: ErrorRequestHandler = (error: unknown, _req, res, next) => {
  if (res.headersSent) return next(error);
  const tipo = typeof error === 'object' && error !== null && 'type' in error ? error.type : undefined;
  if (tipo === 'entity.too.large') return res.status(413).json({ error: 'CUERPO_DEMASIADO_GRANDE' });
  if (tipo === 'entity.parse.failed') return res.status(400).json({ error: 'JSON_INVALIDO' });
  return res.status(500).json({ error: 'ERROR_INTERNO' });
};

export function crearAppHttp(rutas: Router): Express {
  const app = express();
  app.use(express.json({ limit: '8kb' }));
  app.use(rutas);
  app.use((_req, res) => { res.status(404).json({ error: 'RUTA_NO_ENCONTRADA' }); });
  app.use(manejarError);
  return app;
}
