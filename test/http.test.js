import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createServer } from 'node:http';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { componer } from '../dist/componer.js';

const solicitud = { usuarioId: 'U-001', salaId: 'A-101', desde: '2027-03-10T09:00:00Z', hasta: '2027-03-10T10:00:00Z' };

async function conApi(config, ejecutar) {
  const server = createServer(componer(config)).listen(0, '127.0.0.1');
  await once(server, 'listening');
  try {
    await ejecutar(async solicitud => {
      const res = await fetch('http://127.0.0.1:' + server.address().port + '/reservas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(solicitud)
      });
      return { estado: res.status, cuerpo: await res.json() };
    });
  } finally {
    await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  }
}

for (const modo of ['memoria', 'archivo']) {
  test('mismo contrato HTTP con ' + modo, async () => {
    const carpeta = await mkdtemp(join(tmpdir(), 'reservas-'));
    const config = { modo, ruta: join(carpeta, 'reservas.json') };
    try {
      await conApi(config, async post => {
        assert.equal((await post(solicitud)).estado, 201);
        const segunda = await post(solicitud);
        assert.equal(segunda.estado, 409);
        assert.equal(segunda.cuerpo.error, 'SOLAPAMIENTO');
        assert.equal((await post({ ...solicitud, hasta: solicitud.desde })).estado, 400);
      });
      await conApi(config, async post => {
        assert.equal((await post(solicitud)).estado, modo === 'archivo' ? 409 : 201);
      });
    } finally {
      await rm(carpeta, { recursive: true, force: true });
    }
  });
}


test('un módulo consulta al otro por su API pública en el mismo proceso', async () => {
  await conApi({ modo: 'memoria' }, async post => {
    const noHabilitada = await post({ ...solicitud, salaId: 'B-202' });
    assert.equal(noHabilitada.estado, 404);
    assert.equal(noHabilitada.cuerpo.error, 'SALA_NO_DISPONIBLE');
    assert.equal((await post({ ...solicitud, salaId: 'DESCONOCIDA' })).estado, 404);
    assert.equal((await post(solicitud)).estado, 201);
  });
});
