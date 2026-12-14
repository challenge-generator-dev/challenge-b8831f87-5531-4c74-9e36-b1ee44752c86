# Implementación de API para consumir eventos de Kafka

El sistema debe publicar y consumir eventos en un topic Kafka y mostrar el estado de las órdenes en tiempo real. La interfaz de usuario ya está implementada y se actualizará automáticamente al recibir los eventos. El objetivo es desarrollar la API y la lógica de negocio necesaria para procesar y enviar estos eventos.

## Informacion General

| Campo | Valor |
|-------|-------|
| **Tema** | Consumo de eventos en tiempo real con Kafka |
| **Nivel** | advanced-l2 |
| **Tipo** | practical |
| **Tiempo estimado** | 8 horas |

## Fases del Reto

### Fase 0: Configuración del Proyecto

**Objetivo:** Tener el proyecto base del reto funcionando en tu máquina: clonar el repositorio, instalar las herramientas y ejecutar el comando de verificación antes de empezar a practicar.

**Tiempo estimado:** 15-30 minutos

**Instrucciones:**

- Instala las herramientas para ejecutar el proyecto: Node.js 18+ y npm.
- Clona el repositorio del reto (el enlace viene en la entrega del reto y en la sección "Repositorio del Proyecto" del PDF) y ábrelo en tu IDE.
- Instala las dependencias y ejecuta `(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npx ng build) && docker compose config -q` en la raíz del repositorio.
- Si el comando falla, revisa el mensaje: puede deberse a bloques de práctica (`TODO(reto)`) todavía vacíos; el resto del repositorio no debería romperlo.
- Ubica los archivos de práctica: son los que contienen `TODO(reto)` (búscalos en el repositorio). Lee el README.md y el AGENTS.md antes de empezar.

**Entregable:** Ejecuta `(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npx ng build) && docker compose config -q`; debe terminar sin errores. Si falla, revisa el mensaje antes de tocar código.

<details>
<summary>Pistas de conocimiento</summary>

- Los archivos con `TODO(reto)` son el ejercicio: el resto del repositorio ya está resuelto y no hace falta tocarlo.
- Si el comando de verificación falla, revisa la versión de las herramientas instaladas antes de modificar código.
- AGENTS.md describe el reto, el comando de verificación y las reglas del repositorio.

</details>

### Fase 1: Configuración inicial del servidor

**Objetivo:** Configurar el servidor para conectarse a Kafka y recibir eventos.

**Tiempo estimado:** 2 horas

**Instrucciones:**

- Configurar el servidor para conectarse a un broker Kafka.
- Crear un consumer para escuchar eventos en un topic específico.
- Implementar la lógica para procesar los eventos recibidos.

**Entregable:** Servidor configurado y conectado a Kafka, capaz de recibir y procesar eventos.

<details>
<summary>Pistas de conocimiento</summary>

- Configuración de Kafka y creación de topics.
- Uso de bibliotecas para consumir eventos de Kafka.

</details>

### Fase 2: Implementación de la lógica de negocio

**Objetivo:** Desarrollar la lógica de negocio para procesar los eventos y actualizar el estado de las órdenes.

**Tiempo estimado:** 3 horas

**Instrucciones:**

- Implementar la lógica para procesar cada evento recibido.
- Actualizar el estado de las órdenes en la base de datos.
- Enviar una notificación a la interfaz de usuario para actualizar la visualización.

**Entregable:** Lógica de negocio implementada para procesar eventos y actualizar el estado de las órdenes.

<details>
<summary>Pistas de conocimiento</summary>

- Manejo de transacciones en la base de datos.
- Envío de notificaciones a la interfaz de usuario.

</details>

### Fase 3: Pruebas y optimización

**Objetivo:** Realizar pruebas y optimizar el rendimiento del servidor.

**Tiempo estimado:** 3 horas

**Instrucciones:**

- Reancla la optimización a InMemoryOrderStateStore: implementa acceso incremental por orden y evita reconstrucciones o copias completas en cada actualización.
- Verifica la pieza con versiones duplicadas y atrasadas, escrituras inválidas, fallos durante la persistencia y una ráfaga de 10 000 actualizaciones.
- Mide latencia y throughput antes y después de la optimización, conserva la última versión de cada orden y documenta los resultados y las decisiones de consistencia en el entregable.
- La documentación aislada no cierra la fase: el almacén debe integrarse mediante OrderStateStore y superar sus pruebas de aceptación y la corrida e2e.

**Entregable:** Almacén de estado en memoria integrado a la proyección, con escrituras condicionales por versión, instantáneas consistentes, prueba de carga reproducible y notas de operación.

<details>
<summary>Pistas de conocimiento</summary>

- Herramientas para realizar pruebas de carga.
- Técnicas de optimización de rendimiento.

</details>

## Dimensiones Evaluadas

- **queEs**: ¿Qué es un evento en Kafka y cómo se consume?
- **paraQueSirve**: ¿Para qué sirve la lógica de negocio en este contexto?
- **comoSeUsa**: ¿Cómo se usa la API para consumir eventos de Kafka?
- **erroresComunes**: ¿Cuáles son los errores comunes al consumir eventos de Kafka y cómo se manejan?
- **queDecisionesImplica**: ¿Qué decisiones implica la optimización del rendimiento del servidor?

## Criterios de Evaluacion

- Configuración correcta del servidor para conectarse a Kafka y recibir eventos.
- Implementación de la lógica de negocio para procesar eventos y actualizar el estado de las órdenes.
- Realización de pruebas de carga y optimización del rendimiento del servidor.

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

## Pruebas de aceptacion

Las pruebas de aceptacion (columna "Prueba" de la tabla) son de **solo lectura**: definen que significa "listo". No las edites, no las borres y no les agregues `skip`; lo que se resuelve es el codigo de cada pieza.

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

## Verificacion

Ejecuta este comando; debe terminar sin errores. Si falla, revisa el mensaje antes de tocar codigo:

```bash
(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npx ng build) && docker compose config -q
```

---

*Reto generado automaticamente por Challenge Generator - Pragma*
