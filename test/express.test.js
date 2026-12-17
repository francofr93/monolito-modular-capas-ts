import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createServer } from 'node:http';
import test from 'node:test';
import { componer } from '../dist/componer.js';

test('Express traduce JSON inválido y cuerpos grandes a respuestas HTTP', async () => {
  const servidor = createServer(componer()).listen(0, '127.0.0.1');
  await once(servidor, 'listening');
  const url = 'http://127.0.0.1:' + servidor.address().port;
  try {
    const invalido = await fetch(url + '/reservas', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{'
    });
    assert.equal(invalido.status, 400);
    assert.equal((await invalido.json()).error, 'JSON_INVALIDO');
    const grande = await fetch(url + '/reservas', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ texto: 'x'.repeat(9000) })
    });
    assert.equal(grande.status, 413);
    assert.equal((await grande.json()).error, 'CUERPO_DEMASIADO_GRANDE');
  } finally {
    await new Promise((resolve, reject) => servidor.close(error => error ? reject(error) : resolve()));
  }
});
