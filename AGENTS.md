# AGENTS.md

Instrucciones para el agente de IA que abra este repositorio (Claude Code, Cursor, Codex, Copilot, Gemini). Se cargan solas: no hay que pegar nada en ningun chat.

## Que es este repositorio

Es el codigo base de un reto de aprendizaje de Pragma: **Implementación de API para consumir eventos de Kafka**.

| | |
|---|---|
| Tema | Consumo de eventos en tiempo real con Kafka |
| Nivel | advanced-l2 |
| Chapter | Frontend |
| Especialidad | Node |
| Stack | TypeScript 5.7 / NestJS 11 |
| Patron arquitectonico | Arquitectura hexagonal por puertos y adaptadores, con consumidor Kafka de commit manual, proyección idempotente de órdenes en memoria y exposición HTTP/SSE. |
| Tiempo estimado | 8 horas |

## Mapa de componentes

El repo tiene una carpeta por componente. Cada uno se instala y verifica dentro de la suya.

| Componente | Carpeta | Rol | Capa | Track | Tecnologias |
|---|---|---|---|---|---|
| `api` | `api/` | practice | server | Node | Apache Kafka |
| `client` | `client/` | chapter, support | client | Angular | Angular |
| `infra-local` | (raiz) | support | infra | Compose local | Apache Kafka |

## Orden de arranque

1. `docker compose up -d` (en la raiz) — levanta la infraestructura local.
2. `cd api && npm install --no-audit --no-fund && npm run build` — componente `api` (practice).
3. `cd client && npm install --no-audit --no-fund && npx ng build` — componente `client` (chapter, support).

### Contratos entre componentes

- `api` expone http (api: http://localhost:3000, publish: http://localhost:3000/api/orders/events, stream: http://localhost:3000/api/orders/stream):
  - `POST /api/orders/events`
  - `GET /api/orders/stream`
- `client` expone http (api: http://localhost:3000, stream: http://localhost:3000/api/orders/stream):
  - `GET /api/orders/stream`

## Receta del stack

Esqueleto obligatorio:

- `package.json y tsconfig.json en la raiz`
- `src/main.ts como bootstrap`
- `modulo raiz de Nest`
- `src/domain con entidades y puertos`
- `src/application con casos de uso`
- `src/infrastructure con repositorios y controller`

Trampas conocidas:

- No inventes versiones de npm. Usa rango con caret (`^5.7.2`) sobre una version que exista, o deja que el paquete la resuelva. Una version inexistente (ej. `@types/react-router-dom@6.19.0`) hace fallar `npm install` con ETARGET y el proyecto no instala.
- Los paquetes `@types/*` solo hacen falta para librerias que no traen sus propios tipos. React Router, NestJS y Prisma ya los traen: agregar `@types/` de esos rompe o sobra.
- El `tsconfig.json` es obligatorio: sin el, `tsc` no sabe que compilar.

Dependencias:

- @nestjs/cli 11.0.24
- @nestjs/common 10.4.22
- @nestjs/core 10.4.22
- @nestjs/platform-express 10.4.22
- @nestjs/schematics 11.1.0
- @types/autocannon 7.12.7
- @types/supertest 7.2.1
- express 5.3.0
- kafkajs 2.2.4
- reflect-metadata 0.2.2
- rxjs 7.8.2
- ts-node 10.9.2
- @types/express 4.17.25
- @types/node 22.20.5
- typescript 5.7.3
- jest 29.7.0
- ts-jest 29.2.5
- @types/jest 29.5.14

## Tu tarea

Dejar este proyecto en estado **verificable**: que el comando de verificacion corra sin errores. Escribi los archivos en disco, en este repositorio. No generes ZIPs ni archivos adjuntos.

En orden:

1. Segui el orden de arranque del mapa de componentes (infraestructura local primero) y corre `(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npx ng build) && docker compose config -q` desde la raiz: mira que falla.
2. Completa lo que falte de la lista de abajo: manifiesto de dependencias, punto de entrada, capa de interfaz y las capas del patron declarado.
3. Arregla SOLO los errores que impiden compilar o arrancar.
4. Volve a correr `(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npx ng build) && docker compose config -q` hasta que pase.
5. Pará ahí.

## Regla dura: las fases son trabajo del humano

**PROHIBIDO implementar los entregables de las fases.** El valor del reto esta en que la persona los resuelva. Tu trabajo es que tenga un proyecto que arranca; el hueco pedagogico se queda como esta.

No resuelvas nada de esto:

- **Fase 1 — Configuración inicial del servidor**: Servidor configurado y conectado a Kafka, capaz de recibir y procesar eventos.
- **Fase 2 — Implementación de la lógica de negocio**: Lógica de negocio implementada para procesar eventos y actualizar el estado de las órdenes.
- **Fase 3 — Pruebas y optimización**: Almacén de estado en memoria integrado a la proyección, con escrituras condicionales por versión, instantáneas consistentes, prueba de carga reproducible y notas de operación.

Distincion operativa:

- **Arreglar** (si): import faltante, tipo que no existe, dependencia sin declarar, error de sintaxis, archivo referenciado que no existe.
- **No tocar** (no): logica de negocio incompleta, validaciones ausentes, secretos hardcodeados, APIs deprecadas que funcionan, concurrencia insegura, patrones mejorables. Eso es lo que la persona tiene que encontrar.

## Superficie de practica (NO completes)

Estos archivos SON el ejercicio de la persona. No los implementes; deja stubs. No toques la logica que el reto pide completar.

- [ ] `api/src/adapters/outbound/kafka/kafka-order-events.gateway.ts` — La pieza p1 (Integración productora y consumidora con Kafka, control de offsets y manejo de fallos del broker, fase f1) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `api/src/domain/services/order-state-projector.ts` — La pieza p2 (Proyección de estado, validación de transiciones y control de versiones, fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `api/src/adapters/inbound/http/orders-http.controller.ts` — La pieza p3 (Adaptación HTTP y SSE, validación de entrada y mapeo de errores de integración, fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `api/src/adapters/outbound/state/in-memory-order-state.store.ts` — La pieza p7 (Optimización de almacenamiento en memoria, consistencia por versión y procesamiento por lotes, fase f3) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `api/src/config/kafka-connection.config.ts` — absorbida: fuga de la pieza p1
- [ ] `api/src/domain/models/order-event.model.ts` — absorbida: fuga de la pieza p1
- [ ] `api/src/domain/models/publish-order-event-request.model.ts` — absorbida: fuga de la pieza p1
- [ ] `api/src/domain/models/event-publication-receipt.model.ts` — absorbida: fuga de la pieza p1
- [ ] `api/src/domain/models/batch-write-result.model.ts` — absorbida: fuga de la pieza p1
- [ ] `api/src/domain/models/order-domain.errors.ts` — absorbida: fuga de la pieza p1
- [ ] `api/src/adapters/inbound/http/sse-connection.model.ts` — absorbida: fuga de la pieza p1
- [ ] `api/src/domain/ports/order-state-observer.port.ts` — absorbida: fuga de la pieza p1
- [ ] `api/src/domain/ports/order-state-query.port.ts` — absorbida: fuga de la pieza p1
- [ ] `api/src/adapters/outbound/realtime/order-state-stream.hub.ts` — absorbida: fuga de la pieza p1
- [ ] `api/src/main.ts` — absorbida: fuga de la pieza p1
- [ ] `api/src/app.module.ts` — absorbida: fuga de la pieza p1
- [ ] `client/src/app/features/orders-live/orders-live.component.ts` — La pieza p6 (Presentación reactiva del estado de órdenes y de la conexión en Angular, fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).

## Mapa de fases

La **Fase 0** es clonar el repositorio, instalar dependencias y correr las pruebas de aceptacion: todas fallan porque la logica de cada pieza esta pendiente.

| Fase | Pieza (skill) | Archivo:simbolo | Criterios | Prueba | Comando |
|------|---------------|-----------------|-----------|--------|---------|
| f1 — Configuración inicial del servidor | Integración productora y consumidora con Kafka, control de offsets y manejo de fallos del broker | `api/src/adapters/outbound/kafka/kafka-order-events.gateway.ts:KafkaOrderEventsGateway` | El gateway publica eventos válidos en el topic configurado y entrega los eventos consumidos al puerto de entrada del núcleo.; Los payloads corruptos, los fallos de procesamiento y la indisponibilidad del broker no producen pérdida silenciosa de mensajes.; La parada del servidor deja de aceptar mensajes nuevos y espera el procesamiento en curso antes de cerrar Kafka. | `api/src/acceptance/f1.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f1.test.ts` |
| f2 — Implementación de la lógica de negocio | Proyección de estado, validación de transiciones y control de versiones | — | Un evento publicado por HTTP recorre Kafka, actualiza la proyección de la orden y aparece en la interfaz sin recargar la página.; Solo las versiones nuevas y las transiciones válidas modifican el estado visible de una orden.; La interfaz distingue los estados vacío, conectado y desconectado, conserva el último estado conocido ante un error y libera sus suscripciones. | `api/src/acceptance/f2.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f2.test.ts` |
| f2 — Implementación de la lógica de negocio | Adaptación HTTP y SSE, validación de entrada y mapeo de errores de integración | — | Un evento publicado por HTTP recorre Kafka, actualiza la proyección de la orden y aparece en la interfaz sin recargar la página.; Solo las versiones nuevas y las transiciones válidas modifican el estado visible de una orden.; La interfaz distingue los estados vacío, conectado y desconectado, conserva el último estado conocido ante un error y libera sus suscripciones. | `api/src/acceptance/f2.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f2.test.ts` |
| f2 — Implementación de la lógica de negocio | Consumo SSE resiliente en Angular y aislamiento del cliente de tiempo real | — | Un evento publicado por HTTP recorre Kafka, actualiza la proyección de la orden y aparece en la interfaz sin recargar la página.; Solo las versiones nuevas y las transiciones válidas modifican el estado visible de una orden.; La interfaz distingue los estados vacío, conectado y desconectado, conserva el último estado conocido ante un error y libera sus suscripciones. | `client/src/acceptance/f2.test.ts` | `cd client && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f2.test.ts` |
| f2 — Implementación de la lógica de negocio | Estado reactivo de órdenes en cliente e inversión de dependencias hacia el transporte | — | Un evento publicado por HTTP recorre Kafka, actualiza la proyección de la orden y aparece en la interfaz sin recargar la página.; Solo las versiones nuevas y las transiciones válidas modifican el estado visible de una orden.; La interfaz distingue los estados vacío, conectado y desconectado, conserva el último estado conocido ante un error y libera sus suscripciones. | `client/src/acceptance/f2.test.ts` | `cd client && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f2.test.ts` |
| f2 — Implementación de la lógica de negocio | Presentación reactiva del estado de órdenes y de la conexión en Angular | `client/src/app/features/orders-live/orders-live.component.ts:OrdersLiveComponent` | Un evento publicado por HTTP recorre Kafka, actualiza la proyección de la orden y aparece en la interfaz sin recargar la página.; Solo las versiones nuevas y las transiciones válidas modifican el estado visible de una orden.; La interfaz distingue los estados vacío, conectado y desconectado, conserva el último estado conocido ante un error y libera sus suscripciones. | `client/src/acceptance/f2.test.ts` | `cd client && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f2.test.ts` |
| f3 — Pruebas y optimización | Optimización de almacenamiento en memoria, consistencia por versión y procesamiento por lotes | — | La proyección conserva la última versión de cada orden durante ráfagas y escrituras fuera de orden.; Un fallo de escritura no destruye la última instantánea válida ni modifica parcialmente el estado.; La entrega incluye mediciones reproducibles de latencia y throughput para 10 000 actualizaciones y las compara con la implementación previa.; La corrida e2e mantiene la interfaz actualizada durante la ráfaga sin pérdida de versiones ni estados obsoletos visibles. | `api/src/acceptance/f3.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f3.test.ts` |

## Pruebas de aceptacion y ubicacion de la logica

Las pruebas de aceptacion (columna "Prueba" de la tabla) son de **solo lectura**: definen que significa "listo". No las edites, no las borres y no les agregues `skip`; lo que se resuelve es el codigo de cada pieza.

La logica de cada pieza va en su archivo; no la muevas a otro.

## Lo que falta y tenes que completar

### 1. Referencias colgando (1)

Salieron de un analisis estatico del codigo que SI esta en el repo. Cada una rompe la compilacion:

- [ ] `client/src/app/features/orders-live/orders-live.component.ts` — `OrdersLiveServicePort.connect`
      Se invoca `connect` sobre `OrdersLiveServicePort`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.

### Presentes (52)

- `api/package.json`
- `api/tsconfig.json`
- `api/src/config/runtime.config.ts`
- `api/src/config/kafka-connection.config.ts`
- `api/src/domain/models/order-state.model.ts`
- `api/src/domain/models/order-event.model.ts`
- `api/src/domain/models/publish-order-event-request.model.ts`
- `api/src/domain/models/event-publication-receipt.model.ts`
- `api/src/adapters/outbound/kafka/kafka-order-events.gateway.ts`
- `api/src/domain/models/batch-write-result.model.ts`
- `api/src/domain/models/order-domain.errors.ts`
- `api/src/adapters/inbound/http/sse-connection.model.ts`
- `api/src/domain/ports/order-event-intake.port.ts`
- `api/src/domain/ports/order-event-publisher.port.ts`
- `api/src/domain/ports/order-state-store.port.ts`
- `api/src/domain/ports/order-state-observer.port.ts`
- `api/src/domain/ports/order-state-query.port.ts`
- `api/src/adapters/outbound/realtime/order-state-stream.hub.ts`
- `api/src/domain/services/order-state-projector.ts`
- `api/src/adapters/inbound/http/orders-http.controller.ts`
- `api/src/adapters/outbound/state/in-memory-order-state.store.ts`
- `api/src/main.ts`
- `api/src/app.module.ts`
- `api/src/acceptance/f1.test.ts`
- `api/src/acceptance/f2.test.ts`
- `api/src/acceptance/f3.test.ts`
- `client/package.json`
- `client/angular.json`
- `client/tsconfig.json`
- `client/tsconfig.app.json`
- `client/src/index.html`
- `client/src/app/app.ts`
- `client/src/app/domain/app.component.ts`
- `client/src/app/domain/core/config/realtime-endpoint.config.ts`
- `client/src/app/domain/core/models/order-state.model.ts`
- `client/src/app/domain/core/models/order-view-model.model.ts`
- `client/src/app/domain/core/models/connection-state.model.ts`
- `client/src/app/domain/core/realtime/event-source.factory.ts`
- `client/src/app/features/orders-live/orders-live.component.ts`
- `client/src/acceptance/f2.test.ts`
- `client/src/app/domain/core/ports/realtime-events.port.ts`
- `client/src/app/domain/core/ports/order-live-view.port.ts`
- `client/src/app/domain/core/realtime/realtime-client.ts`
- `client/src/app/domain/core/realtime/realtime-events.adapter.ts`
- `client/src/app/domain/core/state/orders-live.service.ts`
- `client/src/app/features/orders-live/order-live-view.adapter.ts`
- `client/src/app/features/orders-live/orders-live.providers.ts`
- `client/src/main.ts`
- `client/src/app/app.config.ts`
- `docker-compose.yml`
- `infra-local/README.md`
- `infra-local/kafka/create-topics.sh`

### Capas del patron declarado

Son las capas que la propuesta arquitectonica plantea, marcadas segun existan hoy en el repo. Orientan donde poner el codigo nuevo; no son una condicion para compilar.

- `api` (presente)
- `api/.` (ausente)
- `api/src` (presente)
- `api/src/config` (presente)
- `api/src/domain` (presente)
- `api/src/domain/models` (presente)
- `api/src/domain/ports` (presente)
- `api/src/domain/services` (presente)
- `api/src/adapters` (presente)
- `api/src/adapters/inbound` (presente)
- `api/src/adapters/inbound/http` (presente)
- `api/src/adapters/outbound` (presente)
- `api/src/adapters/outbound/kafka` (presente)
- `api/src/adapters/outbound/state` (presente)
- `api/src/adapters/outbound/realtime` (presente)
- `api/src/performance` (ausente)
- `client` (presente)
- `client/.` (ausente)
- `client/src` (presente)
- `client/src/app` (presente)
- `client/src/app/core` (ausente)
- `client/src/app/core/config` (ausente)
- `client/src/app/core/models` (ausente)
- `client/src/app/core/ports` (ausente)
- `client/src/app/core/realtime` (ausente)
- `client/src/app/core/state` (ausente)
- `client/src/app/features` (presente)
- `client/src/app/features/orders-live` (presente)

## Verificacion

```bash
(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npx ng build) && docker compose config -q
```

El comando tiene que pasar SIN implementar los archivos de la superficie de practica: solo andamiaje.

Ese comando pasando es la definicion de "terminado" para vos.

## Convenciones que tenes que respetar

- Un solo ecosistema: no declares librerias de otro lenguaje ni mezcles gestores de paquetes.
- Toda libreria que uses tiene que estar declarada en el manifiesto de dependencias.
- Todo import declarado tiene que usarse; todo tipo usado tiene que existir o venir de una dependencia declarada.
- Cada componente vive en su carpeta: instala y compila dentro de ella, y no muevas archivos entre componentes.
- Respeta los contratos entre componentes (endpoints, topics) tal como estan declarados en el mapa de componentes.
- El patron es **Arquitectura hexagonal por puertos y adaptadores, con consumidor Kafka de commit manual, proyección idempotente de órdenes en memoria y exposición HTTP/SSE.**: los contratos (interfaces, puertos) los define la capa interna y los implementa la externa, nunca al revés.
- Los archivos que crees llevan implementacion real, no stubs: sin `TODO`, sin cuerpos vacios, sin `// getters y setters`.

## Contexto del candidato

Sirve para calibrar el nivel del codigo, no para resolver las fases.

- Perfil: Chapter Frontend, Especialidad Desarrollador, Tecnología Angular, Advanced L2
- Brecha que el reto ataca: Publicar y consumir eventos en un topic Kafka y mostrarlos en tiempo real (corrida e2e c1-1)
- Mision: Mostrar en vivo el estado de las ordenes

---

*Generado por Challenge Generator — Pragma. `README.md` tiene el enunciado completo del reto para la persona. `PROMPT_MEJORA.md` es la variante para pegar en un chat, si se prefiere ese flujo.*
