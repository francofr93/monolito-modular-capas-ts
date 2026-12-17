# Reservas Campus · Monolito modular por capas (TS)

Esta variante didáctica distribuye la presentación HTTP entre los cuatro módulos. Conserva un solo servidor Express.

## Estructura

```text
src/
├── modulos/
│   ├── reservas/
│   │   ├── presentacion/http.ts
│   │   ├── aplicacion/servicio-reservas.ts
│   │   ├── dominio/reserva.ts
│   │   ├── persistencia/repositorio-reservas.ts
│   │   └── index.ts
│   ├── usuarios/         # mismas capas
│   ├── espacios/         # mismas capas
│   └── notificaciones/   # mismas capas
├── aplicacion/flujo-reserva.ts
├── componer.ts
├── http-app.ts
└── main.ts
```

## Responsabilidades

- **Presentación** recibe HTTP y convierte resultados o errores conocidos en respuestas.
- **Aplicación** coordina las operaciones de cada módulo y utiliza sus repositorios concretos.
- **Dominio** contiene las reglas y los conceptos del negocio.
- **Persistencia** almacena o consulta datos. Puede usar tipos y reglas del dominio.

`componer.ts` crea los servicios y monta las rutas de cada módulo. `aplicacion/flujo-reserva.ts` coordina el guardado y la confirmación.

## Dependencias

El servicio de Reservas utiliza `RepositorioReservas`, `ServicioUsuarios` y `ServicioEspacios`. Los módulos se consumen mediante sus `index`. La presentación de Reservas invoca el flujo de coordinación. El dominio no importa aplicación ni persistencia.

## Ejecutar

```powershell
npm install
npm run dev
```

En otra terminal, envía una reserva:

```powershell
$body = @{ usuarioId='U-001'; salaId='A-101'; desde='2027-03-10T09:00:00Z'; hasta='2027-03-10T10:00:00Z' } | ConvertTo-Json
Invoke-RestMethod -Method Post -Uri http://127.0.0.1:3000/reservas -ContentType 'application/json' -Body $body
```

Repite la petición para observar el conflicto 409. También puedes consultar `/usuarios`, `/salas` y `/notificaciones`.

## Verificar

```powershell
npm test
```

Las pruebas incluyen el contrato HTTP, la reserva y las reglas de dependencia entre capas. La raíz de composición puede importar las rutas de cada módulo para montarlas.


