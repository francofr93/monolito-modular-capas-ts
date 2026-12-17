import { componer } from './componer.js';

const [modo = 'memoria', puerto = '3000', ruta] = process.argv.slice(2);
const servidor = componer({ modo, ruta }).listen(Number(puerto), '127.0.0.1', () => {
  const direccion = servidor.address();
  if (direccion && typeof direccion !== 'string') {
    console.log('Reservas de campus en http://127.0.0.1:' + direccion.port + ' (' + modo + ')');
  }
});
