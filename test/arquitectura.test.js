import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { posix } from 'node:path';
import test from 'node:test';

const raiz = new URL('../', import.meta.url);
const extension = existsSync(new URL('src/componer.ts', raiz)) ? '.ts' : '.js';
const modulos = new Set(['reservas', 'espacios', 'usuarios', 'notificaciones']);

function fuentes(carpeta = 'src') {
  return readdirSync(new URL(carpeta + '/', raiz), { withFileTypes: true }).flatMap(entry => {
    const ruta = carpeta + '/' + entry.name;
    if (entry.isDirectory()) return fuentes(ruta);
    return entry.name.endsWith(extension) ? [ruta] : [];
  });
}

function nivel(ruta) {
  const partes = ruta.split('/');
  if (partes[1] !== 'modulos' || !modulos.has(partes[2])) return {};
  return { modulo: partes[2], capa: partes[3] };
}

function violacion(origen, spec) {
  const desde = nivel(origen);
  if (!spec.startsWith('.')) return desde.capa === 'dominio' ? 'El dominio importa infraestructura' : null;
  const destino = posix.normalize(posix.join(posix.dirname(origen), spec)).replace(/\.js$/, extension);
  const hacia = nivel(destino);
  // La raíz de composición conecta los controladores HTTP de cada módulo.
  if (origen === 'src/componer' + extension && hacia.capa === 'presentacion' &&
      destino === 'src/modulos/' + hacia.modulo + '/presentacion/http' + extension) return null;
  if (hacia.modulo && desde.modulo !== hacia.modulo && destino !== 'src/modulos/' + hacia.modulo + '/index' + extension) {
    return 'Se evita la API pública del módulo';
  }
  if (desde.capa === 'dominio' && (hacia.modulo !== desde.modulo || hacia.capa !== 'dominio')) {
    return 'El dominio sale de su capa';
  }
  if (desde.capa === 'persistencia' && hacia.modulo === desde.modulo && !['dominio', 'persistencia'].includes(hacia.capa)) {
    return 'Persistencia depende de una capa superior';
  }
  if (desde.capa === 'presentacion' && hacia.modulo === desde.modulo &&
      !['dominio', 'aplicacion', 'presentacion'].includes(hacia.capa) &&
      destino !== 'src/modulos/' + desde.modulo + '/index' + extension) {
    return 'Presentación accede a persistencia';
  }
  if (desde.capa === 'aplicacion' && hacia.modulo === desde.modulo && !['dominio', 'persistencia', 'aplicacion'].includes(hacia.capa)) {
    return 'Aplicación evita los componentes internos permitidos';
  }
  return null;
}

test('la regla detecta dependencias hacia capas superiores y módulos internos', () => {
  assert.ok(violacion('src/modulos/reservas/dominio/reserva' + extension, '../persistencia/repositorio.js'));
  assert.ok(violacion('src/modulos/reservas/persistencia/repositorio' + extension, '../aplicacion/servicio.js'));
  assert.ok(violacion('src/modulos/reservas/presentacion/http' + extension, '../persistencia/repositorio.js'));
  assert.ok(violacion('src/modulos/reservas/aplicacion/servicio' + extension, '../../usuarios/dominio/usuario.js'));
  assert.equal(violacion('src/componer' + extension, './modulos/usuarios/index.js'), null);
});

test('las dependencias respetan las capas y las API públicas', () => {
  const errores = [];
  for (const ruta of fuentes()) {
    const texto = readFileSync(new URL(ruta, raiz), 'utf8');
    const imports = texto.matchAll(/^\s*(?:import|export)\s+(?:type\s+)?(?:[^'";]*?\s+from\s+)?['"]([^'"]+)['"]/gm);
    for (const [, spec] of imports) {
      const error = violacion(ruta, spec);
      if (error) errores.push(ruta + ' → ' + spec + ' (' + error + ')');
    }
  }
  assert.deepEqual(errores, []);
});
