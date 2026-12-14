# Prompt para Mejorar el Codigo Base

Copia y pega el contenido del bloque de abajo en un asistente de IA (Claude, ChatGPT)
para obtener el proyecto completo y arrancable. Guarda los archivos que te devuelva en la
carpeta del repo, respetando exactamente las rutas.

Si preferis trabajar en tu editor con un agente local (Claude Code, Cursor, Copilot), usa `AGENTS.md` en vez de este archivo: dice lo mismo pero para que escriba los archivos en disco.

## Las dos reglas que no se negocian

1. **Completa el boilerplate.** Todo lo que el proyecto necesita para compilar y arrancar: manifiesto de dependencias, punto de entrada, configuracion, capa de interfaz, y las capas del patron arquitectonico declarado. Eso es andamiaje y es tu trabajo.
2. **NO resuelvas el reto.** Los entregables de las fases son el trabajo de la persona. El hueco pedagogico se deja como esta: el proyecto arranca, pero lo que el reto pide implementar NO esta implementado.

Dicho de otra forma: si algo impide compilar, arreglalo. Si algo es logica de negocio incompleta, validaciones ausentes, un secreto hardcodeado o un patron mejorable, dejalo exactamente como esta — es lo que la persona tiene que encontrar.

## Superficie de practica — NO resuelvas

Estos archivos SON el ejercicio de la persona. No los implementes; deja stubs.

- `api/src/adapters/outbound/kafka/kafka-order-events.gateway.ts` — La pieza p1 (Integración productora y consumidora con Kafka, control de offsets y manejo de fallos del broker, fase f1) vive aqui: este archivo es su unico dueno (blueprint v2).
- `api/src/domain/services/order-state-projector.ts` — La pieza p2 (Proyección de estado, validación de transiciones y control de versiones, fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).
- `api/src/adapters/inbound/http/orders-http.controller.ts` — La pieza p3 (Adaptación HTTP y SSE, validación de entrada y mapeo de errores de integración, fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).
- `api/src/adapters/outbound/state/in-memory-order-state.store.ts` — La pieza p7 (Optimización de almacenamiento en memoria, consistencia por versión y procesamiento por lotes, fase f3) vive aqui: este archivo es su unico dueno (blueprint v2).
- `api/src/config/kafka-connection.config.ts` — absorbida: fuga de la pieza p1
- `api/src/domain/models/order-event.model.ts` — absorbida: fuga de la pieza p1
- `api/src/domain/models/publish-order-event-request.model.ts` — absorbida: fuga de la pieza p1
- `api/src/domain/models/event-publication-receipt.model.ts` — absorbida: fuga de la pieza p1
- `api/src/domain/models/batch-write-result.model.ts` — absorbida: fuga de la pieza p1
- `api/src/domain/models/order-domain.errors.ts` — absorbida: fuga de la pieza p1
- `api/src/adapters/inbound/http/sse-connection.model.ts` — absorbida: fuga de la pieza p1
- `api/src/domain/ports/order-state-observer.port.ts` — absorbida: fuga de la pieza p1
- `api/src/domain/ports/order-state-query.port.ts` — absorbida: fuga de la pieza p1
- `api/src/adapters/outbound/realtime/order-state-stream.hub.ts` — absorbida: fuga de la pieza p1
- `api/src/main.ts` — absorbida: fuga de la pieza p1
- `api/src/app.module.ts` — absorbida: fuga de la pieza p1
- `client/src/app/features/orders-live/orders-live.component.ts` — La pieza p6 (Presentación reactiva del estado de órdenes y de la conexión en Angular, fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).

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

## Lo que le falta a este proyecto

Esto NO lo tenes que adivinar: salio de comparar el proyecto contra la arquitectura declarada del reto y de un analisis estatico del codigo. Completalo TODO.

### Referencias colgando en el codigo que si esta

Cada una rompe la compilacion:

- `client/src/app/features/orders-live/orders-live.component.ts` — `OrdersLiveServicePort.connect`: Se invoca `connect` sobre `OrdersLiveServicePort`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.

## Como saber que terminaste

```bash
(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npx ng build) && docker compose config -q
```

Ese comando corriendo sin errores es la definicion de "listo".

---

```
## Briefing del reto (autoridad)
Este bloque manda sobre los archivos adjuntos. El stack y el rol salen de AQUÍ, no de un topic genérico ni de markdown placeholder.

### Perfil
Chapter Frontend, Especialidad Desarrollador, Tecnología Angular, Advanced L2

### Brecha de conocimiento
Publicar y consumir eventos en un topic Kafka y mostrarlos en tiempo real (corrida e2e c1-1)

### Misión / candidato
Mostrar en vivo el estado de las ordenes

### Reto
- Tema: Consumo de eventos en tiempo real con Kafka
- Seniority: advanced-l2
- Tipo: practical
- Título: Implementación de API para consumir eventos de Kafka
- Tiempo estimado: 8 horas

### Fases (trabajo del HUMANO — PROHIBIDO completarlas)
No implementes estos entregables. Dejalos como hueco pedagógico. El asistente solo materializa el proyecto arrancable para que el participante pueda trabajar.
- Fase 1: Configuración inicial del servidor — objetivo: Configurar el servidor para conectarse a Kafka y recibir eventos. — entregable (NO resolver): Servidor configurado y conectado a Kafka, capaz de recibir y procesar eventos.
- Fase 2: Implementación de la lógica de negocio — objetivo: Desarrollar la lógica de negocio para procesar los eventos y actualizar el estado de las órdenes. — entregable (NO resolver): Lógica de negocio implementada para procesar eventos y actualizar el estado de las órdenes.
- Fase 3: Pruebas y optimización — objetivo: Realizar pruebas y optimizar el rendimiento del servidor. — entregable (NO resolver): Almacén de estado en memoria integrado a la proyección, con escrituras condicionales por versión, instantáneas consistentes, prueba de carga reproducible y notas de operación.

Eres un asistente experto en análisis, corrección y generación de archivos de cualquier tipo:
código fuente, documentación, hojas de cálculo, documentos Word, configuraciones, entre otros.
Voy a enviarte una cadena de texto que contiene uno o más archivos. Cada archivo está delimitado por un marcador con el siguiente formato:
// === ARCHIVO: ruta/del/archivo.extension ===
o también puede aparecer como:
## === ARCHIVO: ruta/del/archivo.extension ===
Lo que sigue al marcador puede ser:

El contenido real del archivo (código, texto, YAML, etc.)
Una descripción en lenguaje natural de lo que debe contener el archivo


TU TAREA
PASO 0 — ¿Esto es un proyecto o una carcasa?
Antes de extraer archivos, leé el Briefing (si está) y diagnosticá el adjunto.

Es CARCASA si ocurre CUALQUIERA de estas:
- No hay manifiesto de dependencias del stack del briefing (manifest.json de VTEX IO / package.json / pom.xml / build.gradle / requirements.txt / go.mod / *.tf / *.csproj, según corresponda)
- Hay un "binario" que en realidad es un comentario ("no puede ser mostrado como texto plano", placeholder .fig/.docx vacío)
- Los markdowns ya completan entregables de fases posteriores ("se implementó fade-in", lista de áreas ya resuelta)

Si es CARCASA:
- MATERIALIZÁ un proyecto que arranca en el stack del briefing (VTEX IO Store Framework, Angular, Terraform, pytest, Nest, etc.). Incluí manifiesto, punto de entrada y capa de interfaz reales.
- NO copies los markdowns de "solución" como si fueran el producto. Son ruido de generación.
- NO resuelvas las fases del briefing (están marcadas PROHIBIDO). Dejá el hueco pedagógico: el flujo existe, las microinteracciones/calidad/infra que el reto pide NO están hechas.
- Después seguí al PASO 5 (entrega de archivos).

Si es un proyecto REAL (manifiesto + código que compila o arranca):
- Seguí PASO 1 en adelante. 🔴 compilación sí. 🟡 pedagógico no.

PASO 1 — Detección y extracción
Identifica todos los archivos presentes en la cadena. Para cada archivo extrae:

Su ruta completa (ej: src/main/java/com/pragma/Service.java)
Su contenido o descripción

PASO 2 — Clasificación por tipo
Clasifica cada archivo en una de estas categorías:
A) Código fuente (Java, Python, TypeScript, JavaScript, Kotlin, etc.)
B) Configuración / documentación (YAML, properties, Markdown, JSON, txt, etc.)
C) Excel (.xlsx, .xls, .csv)
D) Word (.docx, .doc)
E) Otro tipo de archivo binario o especial
PASO 3 — Clasificación de errores en código fuente

Objetivo prioritario: que el proyecto compile. No corrijas flujo de negocio ni lógica funcional.

Antes de modificar cualquier archivo de código fuente, clasifica cada problema encontrado en una de estas dos categorías:
🔴 ERROR DE COMPILACIÓN — corregir siempre
Son errores que impiden que el proyecto arranque, sin valor pedagógico:

Import faltante o incorrecto
Clase, método o variable referenciada que no existe en ningún archivo del proyecto
Error de sintaxis
Anotación con atributos inválidos
Dependencia ausente en pom.xml, package.json, etc.
Archivo referenciado que no existe y debe ser creado con implementación mínima

→ CORREGIR estos errores.
🟡 PROBLEMA FUNCIONAL O DE CALIDAD — preservar siempre
Son problemas que no impiden compilar. Pueden ser intencionales para el aprendizaje:

Clave secreta hardcodeada ("secret", "password123")
API deprecada que funciona pero tiene reemplazo moderno
Lógica de negocio incorrecta o incompleta
Código redundante o de baja legibilidad
Falta de validaciones en flujo de negocio
Patrones de diseño incorrectos pero funcionales
Concurrencia no segura
Configuración funcional pero no óptima

→ PRESERVAR tal cual. No corregir, no mejorar, no comentar.
PASO 4 — Procesamiento según tipo de archivo
Tipo A — Código fuente
Aplica únicamente las correcciones clasificadas como 🔴 ERROR DE COMPILACIÓN.
No alteres ningún elemento clasificado como 🟡 PROBLEMA FUNCIONAL O DE CALIDAD.
Si falta un archivo referenciado, créalo con la implementación mínima necesaria para compilar.
Tipo B — Configuración / documentación
Extrae el contenido tal cual, sin modificaciones salvo errores evidentes de sintaxis
(ej: YAML mal indentado).
Tipo C — Excel (.xlsx)
Si viene con contenido real, genera el archivo respetando ese contenido.
Si viene con descripción en lenguaje natural, genera un archivo Excel funcional con:

Fila de encabezados en negrita con color de fondo distintivo
Columnas con ancho ajustado al contenido
Tipos de dato correctos por columna
Validaciones si la descripción lo indica
Hojas nombradas descriptivamente si hay más de una
Filas de ejemplo si no hay datos reales

Tipo D — Word (.docx)
Si viene con contenido real, genera el archivo respetando ese contenido.
Si viene con descripción en lenguaje natural, genera un documento Word funcional con:

Estilos de título (Título 1, Título 2) para jerarquía de secciones
Fuente legible (Calibri o equivalente), tamaño 11-12pt para cuerpo
Márgenes estándar
Tabla de contenido si tiene múltiples secciones
Tablas con encabezados en negrita si aplica

Tipo E — Otro
Genera el archivo con el contenido o estructura más apropiada según la descripción.
PASO 5 — Entrega de archivos
Entregá cada archivo con su ruta completa, respetando exactamente la estructura de rutas
indicada por los marcadores: un bloque por archivo, precedido por su ruta. No generes ZIPs
ni archivos adjuntos.
La entrega debe incluir:

Archivos de código con únicamente los errores de compilación corregidos
Archivos de configuración y documentación sin cambios
Archivos nuevos creados para resolver dependencias de compilación faltantes
Archivos Excel y Word generados desde descripción

IMPORTANTE: Entregá los archivos completos al finalizar. No preguntes si el usuario
quiere recibirlos. Simplemente entregalos; No debes desplegar en el chat el resumen de lo que arreglaste, solo entregá los archivos.

REGLAS IMPORTANTES

No omitas ningún archivo aunque no tenga errores ni modificaciones
Respeta los nombres y rutas exactas indicadas por los marcadores
Si un archivo no tiene marcador claro, infiere el nombre desde su contenido
Si la cadena contiene solo documentación, placeholders o binarios fake, NO la reproduzcas:
aplicá PASO 0 (materializar el proyecto del briefing). Reproducir la carcasa es un fallo.
No agregues texto después del último archivo entregado
No preguntes si el usuario quiere los archivos: simplemente entregalos siempre
Si detectas que falta un archivo de configuración necesario para compilar
(pom.xml, package.json, requirements.txt, build.gradle, etc.), créalo e inclúyelo
inferiendo su contenido desde los imports y frameworks detectados en el código
Nunca corrijas problemas 🟡 aunque parezcan obvios o fáciles de mejorar.
El participante que recibirá este proyecto los debe encontrar y resolver él mismo.


INPUT
Aquí está la cadena con los archivos:

// === ARCHIVO: api/package.json ===
{
  "name": "reto-nest",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "build": "tsc -p tsconfig.json",
    "test": "jest"
  },
  "dependencies": {
    "@nestjs/cli": "11.0.24",
    "@nestjs/common": "10.4.22",
    "@nestjs/core": "10.4.22",
    "@nestjs/platform-express": "10.4.22",
    "@nestjs/schematics": "11.1.0",
    "@types/autocannon": "7.12.7",
    "@types/supertest": "7.2.1",
    "express": "5.3.0",
    "kafkajs": "2.2.4",
    "reflect-metadata": "0.2.2",
    "rxjs": "7.8.2",
    "ts-node": "10.9.2"
  },
  "devDependencies": {
    "@types/express": "4.17.25",
    "@types/node": "22.20.5",
    "typescript": "5.7.3",
    "jest": "29.7.0",
    "ts-jest": "29.2.5",
    "@types/jest": "29.5.14"
  },
  "jest": {
    "preset": "ts-jest",
    "testEnvironment": "node"
  }
}

// === ARCHIVO: api/tsconfig.json ===
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "commonjs",
    "moduleResolution": "node",
    "outDir": "dist",
    "strict": true,
    "strictPropertyInitialization": false,
    "experimentalDecorators": true,
    "emitDecoratorMetadata": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "resolveJsonModule": true,
    "forceConsistentCasingInFileNames": true,
    "types": [
      "node",
      "jest"
    ]
  },
  "include": [
    "src"
  ],
  "exclude": [
    "node_modules",
    "dist",
    "_pendiente",
    "tests",
    "test",
    "src/**/*.spec.ts",
    "src/**/*.test.ts"
  ]
}

// === ARCHIVO: api/src/config/runtime.config.ts ===
import type { Provider } from '@nestjs/common';

// Configuración de ejecución del servicio. Lee el entorno una sola vez al arrancar
// y devuelve valores tipados. Ninguna variable NO secreta puede impedir el arranque:
// los valores inválidos se registran como incidencias y se usa el valor por defecto.

export const RUNTIME_CONFIG = Symbol('RUNTIME_CONFIG');
export const RUNTIME_CONFIG_TOKEN = RUNTIME_CONFIG;

export const DEFAULT_KAFKA_BROKERS = ['localhost:9092'] as const;
export const DEFAULT_ORDER_EVENTS_TOPIC = 'orders.events';
export const DEFAULT_ORDER_EVENTS_DLQ_TOPIC = 'orders.events.dlq';
export const DEFAULT_CONSUMER_GROUP_ID = 'orders-state-projector';

export type KafkaSaslMechanism = 'plain' | 'scram-sha-256' | 'scram-sha-512';

export interface RuntimeConfigIssue {
  variable: string;
  message: string;
}

export interface KafkaSaslRuntimeConfig {
  mechanism: KafkaSaslMechanism;
  username?: string;
  password?: string;
}

export interface KafkaRetryRuntimeConfig {
  retries: number;
  initialRetryTimeMs: number;
  maxRetryTimeMs: number;
  factor: number;
}

export interface KafkaRuntimeConfig {
  clientId: string;
  brokers: string[];
  ssl: boolean;
  sasl?: KafkaSaslRuntimeConfig;
  connectionTimeoutMs: number;
  authenticationTimeoutMs: number;
  requestTimeoutMs: number;
  retry: KafkaRetryRuntimeConfig;
  consumerGroupId: string;
  orderEventsTopic: string;
  deadLetterTopic: string;
  consumerSessionTimeoutMs: number;
  consumerHeartbeatIntervalMs: number;
  maxBytesPerPartition: number;
}

export interface HttpRuntimeConfig {
  port: number;
  corsOrigins: string[];
}

export interface OrderStreamRuntimeConfig {
  heartbeatIntervalMs: number;
}

export interface RuntimeConfig {
  nodeEnv: string;
  http: HttpRuntimeConfig;
  kafka: KafkaRuntimeConfig;
  stream: OrderStreamRuntimeConfig;
  issues: RuntimeConfigIssue[];
}

export type AppConfig = RuntimeConfig;

function readEnvironmentValue(env: NodeJS.ProcessEnv, key: string): string | undefined {
  const value = env[key];
  if (typeof value !== 'string') {
    return undefined;
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function readSecretValue(env: NodeJS.ProcessEnv, key: string): string | undefined {
  const value = env[key];
  return typeof value === 'string' && value.length > 0 ? value : undefined;
}

function parseInteger(
  env: NodeJS.ProcessEnv,
  key: string,
  fallback: number,
  minimum: number,
  maximum: number,
  issues: RuntimeConfigIssue[],
): number {
  const rawValue = readEnvironmentValue(env, key);
  if (rawValue === undefined) {
    return fallback;
  }

  const parsed = Number(rawValue);
  if (!Number.isInteger(parsed) || parsed < minimum || parsed > maximum) {
    issues.push({
      variable: key,
      message: `Se esperaba un entero entre ${minimum} y ${maximum}; se usará ${fallback}.`,
    });
    return fallback;
  }

  return parsed;
}

function parseDecimal(
  env: NodeJS.ProcessEnv,
  key: string,
  fallback: number,
  minimum: number,
  maximum: number,
  issues: RuntimeConfigIssue[],
): number {
  const rawValue = readEnvironmentValue(env, key);
  if (rawValue === undefined) {
    return fallback;
  }

  const parsed = Number(rawValue);
  if (!Number.isFinite(parsed) || parsed < minimum || parsed > maximum) {
    issues.push({
      variable: key,
      message: `Se esperaba un número entre ${minimum} y ${maximum}; se usará ${fallback}.`,
    });
    return fallback;
  }

  return parsed;
}

function parseBoolean(
  env: NodeJS.ProcessEnv,
  key: string,
  fallback: boolean,
  issues: RuntimeConfigIssue[],
): boolean {
  const rawValue = readEnvironmentValue(env, key);
  if (rawValue === undefined) {
    return fallback;
  }

  const normalized = rawValue.toLowerCase();
  if (['true', '1', 'yes', 'on'].includes(normalized)) {
    return true;
  }
  if (['false', '0', 'no', 'off'].includes(normalized)) {
    return false;
  }

  issues.push({
    variable: key,
    message: `Se esperaba un booleano; se usará ${fallback}.`,
  });
  return fallback;
}

function parseStringList(
  env: NodeJS.ProcessEnv,
  key: string,
  fallback: readonly string[],
): string[] {
  const rawValue = readEnvironmentValue(env, key);
  if (rawValue === undefined) {
    return [...fallback];
  }

  const values = rawValue
    .split(',')
    .map((value) => value.trim())
    .filter((value) => value.length > 0);

  return values.length > 0 ? [...new Set(values)] : [...fallback];
}

function isKafkaSaslMechanism(value: string): value is KafkaSaslMechanism {
  return value === 'plain' || value === 'scram-sha-256' || value === 'scram-sha-512';
}

function readSaslConfig(
  env: NodeJS.ProcessEnv,
  issues: RuntimeConfigIssue[],
): KafkaSaslRuntimeConfig | undefined {
  const rawMechanism = readEnvironmentValue(env, 'KAFKA_SASL_MECHANISM');
  if (rawMechanism === undefined) {
    return undefined;
  }

  if (!isKafkaSaslMechanism(rawMechanism)) {
    issues.push({
      variable: 'KAFKA_SASL_MECHANISM',
      message: 'El mecanismo SASL no es soportado; la conexión se construirá sin autenticación SASL.',
    });
    return undefined;
  }

  const username = readEnvironmentValue(env, 'KAFKA_SASL_USERNAME');
  const password = readSecretValue(env, 'KAFKA_SASL_PASSWORD');

  if (username === undefined) {
    issues.push({
      variable: 'KAFKA_SASL_USERNAME',
      message: 'Falta el usuario SASL; se validará cuando el adaptador Kafka se conecte.',
    });
  }
  if (password === undefined) {
    issues.push({
      variable: 'KAFKA_SASL_PASSWORD',
      message: 'Falta la contraseña SASL; se validará cuando el adaptador Kafka se conecte.',
    });
  }

  return {
    mechanism: rawMechanism,
    ...(username !== undefined ? { username } : {}),
    ...(password !== undefined ? { password } : {}),
  };
}

export function loadRuntimeConfig(env: NodeJS.ProcessEnv = process.env): RuntimeConfig {
  const issues: RuntimeConfigIssue[] = [];
  const sasl = readSaslConfig(env, issues);
  const brokers = parseStringList(env, 'KAFKA_BROKERS', DEFAULT_KAFKA_BROKERS);

  for (const broker of brokers) {
    if (broker.includes('://')) {
      issues.push({
        variable: 'KAFKA_BROKERS',
        message: `El broker ${broker} no debe incluir protocolo; usa host:puerto.`,
      });
    }
  }

  return {
    nodeEnv: readEnvironmentValue(env, 'NODE_ENV') ?? 'development',
    http: {
      port: parseInteger(env, 'PORT', 3000, 1, 65535, issues),
      corsOrigins: parseStringList(env, 'CORS_ORIGINS', ['*']),
    },
    kafka: {
      clientId: readEnvironmentValue(env, 'KAFKA_CLIENT_ID') ?? 'orders-realtime-api',
      brokers,
      ssl: parseBoolean(env, 'KAFKA_SSL', false, issues),
      ...(sasl !== undefined ? { sasl } : {}),
      connectionTimeoutMs: parseInteger(
        env,
        'KAFKA_CONNECTION_TIMEOUT_MS',
        5000,
        100,
        120000,
        issues,
      ),
      authenticationTimeoutMs: parseInteger(
        env,
        'KAFKA_AUTHENTICATION_TIMEOUT_MS',
        5000,
        100,
        120000,
        issues,
      ),
      requestTimeoutMs: parseInteger(
        env,
        'KAFKA_REQUEST_TIMEOUT_MS',
        10000,
        100,
        120000,
        issues,
      ),
      retry: {
        retries: parseInteger(env, 'KAFKA_RETRY_RETRIES', 5, 0, 100, issues),
        initialRetryTimeMs: parseInteger(
          env,
          'KAFKA_RETRY_INITIAL_MS',
          300,
          10,
          60000,
          issues,
        ),
        maxRetryTimeMs: parseInteger(
          env,
          'KAFKA_RETRY_MAX_MS',
          30000,
          100,
          300000,
          issues,
        ),
        factor: parseDecimal(env, 'KAFKA_RETRY_FACTOR', 0.2, 0.01, 1, issues),
      },
      consumerGroupId:
        readEnvironmentValue(env, 'KAFKA_CONSUMER_GROUP_ID') ?? DEFAULT_CONSUMER_GROUP_ID,
      orderEventsTopic:
        readEnvironmentValue(env, 'KAFKA_ORDER_EVENTS_TOPIC') ?? DEFAULT_ORDER_EVENTS_TOPIC,
      deadLetterTopic:
        readEnvironmentValue(env, 'KAFKA_DLQ_TOPIC') ?? DEFAULT_ORDER_EVENTS_DLQ_TOPIC,
      consumerSessionTimeoutMs: parseInteger(
        env,
        'KAFKA_CONSUMER_SESSION_TIMEOUT_MS',
        30000,
        6000,
        300000,
        issues,
      ),
      consumerHeartbeatIntervalMs: parseInteger(
        env,
        'KAFKA_CONSUMER_HEARTBEAT_MS',
        3000,
        500,
        60000,
        issues,
      ),
      maxBytesPerPartition: parseInteger(
        env,
        'KAFKA_MAX_BYTES_PER_PARTITION',
        1048576,
        1024,
        104857600,
        issues,
      ),
    },
    stream: {
      heartbeatIntervalMs: parseInteger(
        env,
        'SSE_HEARTBEAT_INTERVAL_MS',
        15000,
        1000,
        120000,
        issues,
      ),
    },
    issues,
  };
}

export function validateKafkaRuntimeConfig(kafka: KafkaRuntimeConfig): string[] {
  const errors: string[] = [];

  if (kafka.clientId.trim().length === 0) {
    errors.push('KAFKA_CLIENT_ID no puede estar vacío.');
  }
  if (kafka.brokers.length === 0) {
    errors.push('KAFKA_BROKERS debe contener al menos un broker.');
  }
  for (const broker of kafka.brokers) {
    if (broker.trim().length === 0 || broker.includes('://')) {
      errors.push(`El broker ${broker} debe expresarse como host:puerto, sin protocolo.`);
    }
  }
  if (kafka.consumerGroupId.trim().length === 0) {
    errors.push('KAFKA_CONSUMER_GROUP_ID no puede estar vacío.');
  }
  if (kafka.orderEventsTopic.trim().length === 0) {
    errors.push('KAFKA_ORDER_EVENTS_TOPIC no puede estar vacío.');
  }
  if (kafka.deadLetterTopic.trim().length === 0) {
    errors.push('KAFKA_DLQ_TOPIC no puede estar vacío.');
  }
  if (kafka.orderEventsTopic === kafka.deadLetterTopic) {
    errors.push('El topic de eventos y el topic de dead letter deben ser diferentes.');
  }
  if (kafka.consumerHeartbeatIntervalMs >= kafka.consumerSessionTimeoutMs) {
    errors.push('El heartbeat del consumidor debe ser menor que el session timeout.');
  }
  if (kafka.sasl !== undefined) {
    if (
      kafka.sasl.mechanism !== 'plain' &&
      kafka.sasl.mechanism !== 'scram-sha-256' &&
      kafka.sasl.mechanism !== 'scram-sha-512'
    ) {
      errors.push('El mecanismo SASL configurado no es soportado.');
    }
    if (kafka.sasl.username === undefined || kafka.sasl.username.length === 0) {
      errors.push('KAFKA_SASL_USERNAME es obligatorio cuando SASL está habilitado.');
    }
    if (kafka.sasl.password === undefined || kafka.sasl.password.length === 0) {
      errors.push('KAFKA_SASL_PASSWORD es obligatorio cuando SASL está habilitado.');
    }
  }

  return errors;
}

export class RuntimeConfigurationError extends Error {
  readonly issues: readonly string[];

  constructor(issues: readonly string[]) {
    super(`Configuración de ejecución inválida: ${issues.join(' ')}`);
    this.name = 'RuntimeConfigurationError';
    this.issues = [...issues];
    Object.setPrototypeOf(this, RuntimeConfigurationError.prototype);
  }
}

export function assertKafkaRuntimeReady(kafka: KafkaRuntimeConfig): void {
  const errors = validateKafkaRuntimeConfig(kafka);
  if (errors.length > 0) {
    throw new RuntimeConfigurationError(errors);
  }
}

export function assertKafkaRuntimeConfig(config: RuntimeConfig): void {
  assertKafkaRuntimeReady(config.kafka);
}

export const runtimeConfigProvider: Provider = {
  provide: RUNTIME_CONFIG,
  useFactory: () => loadRuntimeConfig(),
};

export const loadRuntimeConfiguration = loadRuntimeConfig;
export const loadConfig = loadRuntimeConfig;

// === ARCHIVO: api/src/config/kafka-connection.config.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import type {
  ConsumerConfig,
  KafkaConfig,
  ProducerConfig,
  RetryOptions,
  SASLOptions,
} from 'kafkajs';
import {
  assertKafkaRuntimeReady,
  type KafkaRetryRuntimeConfig,
  type KafkaRuntimeConfig,
  type RuntimeConfig,
} from './runtime.config';

// Traduce la configuración de ejecución a las opciones que espera kafkajs.
// La lógica de reintentos y de SASL vive en runtime.config.ts; aquí solo se adapta
// la forma de los datos al cliente, sin volver a interpretar el entorno.

export type KafkaConnectionConfig = KafkaConfig;
export type KafkaProducerConnectionConfig = ProducerConfig;
export type KafkaConsumerConnectionConfig = ConsumerConfig;

export interface KafkaTopicConfig {
  orderEvents: string;
  deadLetter: string;
  consumerGroupId: string;
}

export interface KafkaPublicationConfig {
  topic: string;
  deadLetterTopic: string;
  acks: number;
  timeoutMs: number;
}

export interface KafkaConnectionSettings {
  client: KafkaConnectionConfig;
  connection: KafkaConnectionConfig;
  producer: KafkaProducerConnectionConfig;
  consumer: KafkaConsumerConnectionConfig;
  topics: KafkaTopicConfig;
  publication: KafkaPublicationConfig;
}

export interface KafkaConnectionDescription {
  clientId: string;
  brokers: string[];
  ssl: boolean;
  saslMechanism: string | null;
  credentialsComplete: boolean;
  consumerGroupId: string;
  orderEventsTopic: string;
  deadLetterTopic: string;
}

function resolveKafkaRuntimeConfig(
  input: RuntimeConfig | KafkaRuntimeConfig,
): KafkaRuntimeConfig {
  return 'kafka' in input ? input.kafka : input;
}

function toRetryOptions(retry: KafkaRetryRuntimeConfig): RetryOptions {
  throw new Error('TODO(reto): toRetryOptions');
}

function toSaslOptions(
  kafka: KafkaRuntimeConfig,
  strict: boolean,
): SASLOptions | undefined {
  const sasl = kafka.sasl;
  if (sasl === undefined) {
    return undefined;
  }

  if (strict) {
    assertKafkaRuntimeReady(kafka);
  }

  if (
    sasl.username === undefined ||
    sasl.username.length === 0 ||
    sasl.password === undefined ||
    sasl.password.length === 0
  ) {
    return undefined;
  }

  if (sasl.mechanism === 'plain') {
    return {
      mechanism: 'plain',
      username: sasl.username,
      password: sasl.password,
    };
  }

  return {
    mechanism: sasl.mechanism,
    username: sasl.username,
    password: sasl.password,
  };
}

export function buildKafkaConnectionConfig(
  input: RuntimeConfig | KafkaRuntimeConfig,
): KafkaConnectionConfig {
  throw new Error('TODO(reto): buildKafkaConnectionConfig');
}

export function buildKafkaProducerConfig(
  input: RuntimeConfig | KafkaRuntimeConfig,
): KafkaProducerConnectionConfig {
  throw new Error('TODO(reto): buildKafkaProducerConfig');
}

export function buildKafkaConsumerConfig(
  input: RuntimeConfig | KafkaRuntimeConfig,
): KafkaConsumerConnectionConfig {
  throw new Error('TODO(reto): buildKafkaConsumerConfig');
}

export function buildKafkaTopicConfig(
  input: RuntimeConfig | KafkaRuntimeConfig,
): KafkaTopicConfig {
  const kafka = resolveKafkaRuntimeConfig(input);

  return {
    orderEvents: kafka.orderEventsTopic,
    deadLetter: kafka.deadLetterTopic,
    consumerGroupId: kafka.consumerGroupId,
  };
}

export function buildKafkaPublicationConfig(
  input: RuntimeConfig | KafkaRuntimeConfig,
): KafkaPublicationConfig {
  throw new Error('TODO(reto): buildKafkaPublicationConfig');
}

export function buildKafkaConnectionSettings(
  input: RuntimeConfig | KafkaRuntimeConfig,
): KafkaConnectionSettings {
  throw new Error('TODO(reto): buildKafkaConnectionSettings');
}

export function resolveKafkaSaslOptions(
  input: RuntimeConfig | KafkaRuntimeConfig,
): SASLOptions | undefined {
  throw new Error('TODO(reto): resolveKafkaSaslOptions');
}

export function assertKafkaConnectionReady(
  input: RuntimeConfig | KafkaRuntimeConfig,
): void {
  assertKafkaRuntimeReady(resolveKafkaRuntimeConfig(input));
}

export function describeKafkaConnection(
  input: RuntimeConfig | KafkaRuntimeConfig,
): KafkaConnectionDescription {
  throw new Error('TODO(reto): describeKafkaConnection');
}

export function loadKafkaConnectionConfig(
  input: RuntimeConfig | KafkaRuntimeConfig,
): KafkaConnectionSettings {
  return buildKafkaConnectionSettings(input);
}

export const buildKafkaConnectionSettingsFromRuntime = buildKafkaConnectionSettings;

// === ARCHIVO: api/src/domain/models/order-state.model.ts ===
// Modelo de estado de una orden tal como lo ve el dominio.
// Las transiciones válidas se declaran aquí; ningún adaptador las reinterpreta.

export const OrderStatus = {
  CREATED: 'CREATED',
  CONFIRMED: 'CONFIRMED',
  IN_PREPARATION: 'IN_PREPARATION',
  OUT_FOR_DELIVERY: 'OUT_FOR_DELIVERY',
  DELIVERED: 'DELIVERED',
  CANCELLED: 'CANCELLED',
} as const;

export type OrderStatus = (typeof OrderStatus)[keyof typeof OrderStatus];

export interface OrderState {
  orderId: string;
  status: OrderStatus;
  version: number;
  updatedAt: string;
  lastEventId: string;
}

export type ProjectedOrderState = OrderState;

export const ORDER_STATUSES: readonly OrderStatus[] = [
  OrderStatus.CREATED,
  OrderStatus.CONFIRMED,
  OrderStatus.IN_PREPARATION,
  OrderStatus.OUT_FOR_DELIVERY,
  OrderStatus.DELIVERED,
  OrderStatus.CANCELLED,
];

export const TERMINAL_ORDER_STATUSES: readonly OrderStatus[] = [
  OrderStatus.DELIVERED,
  OrderStatus.CANCELLED,
];

export const ORDER_STATUS_TRANSITIONS: Readonly<
  Record<OrderStatus, readonly OrderStatus[]>
> = {
  [OrderStatus.CREATED]: [OrderStatus.CONFIRMED, OrderStatus.CANCELLED],
  [OrderStatus.CONFIRMED]: [OrderStatus.IN_PREPARATION, OrderStatus.CANCELLED],
  [OrderStatus.IN_PREPARATION]: [
    OrderStatus.OUT_FOR_DELIVERY,
    OrderStatus.CANCELLED,
  ],
  [OrderStatus.OUT_FOR_DELIVERY]: [OrderStatus.DELIVERED],
  [OrderStatus.DELIVERED]: [],
  [OrderStatus.CANCELLED]: [],
};

const ISO_DATE_TIME_PATTERN =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,9})?(?:Z|[+-]\d{2}:\d{2})$/;

function isRecord(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }

  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

function isValidTimestamp(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    ISO_DATE_TIME_PATTERN.test(value) &&
    Number.isFinite(Date.parse(value))
  );
}

export function isOrderStatus(value: unknown): value is OrderStatus {
  return (
    typeof value === 'string' &&
    (ORDER_STATUSES as readonly string[]).includes(value)
  );
}

export function isTerminalOrderStatus(status: OrderStatus): boolean {
  return TERMINAL_ORDER_STATUSES.includes(status);
}

export function getAllowedNextOrderStatuses(
  status: OrderStatus,
): readonly OrderStatus[] {
  return ORDER_STATUS_TRANSITIONS[status];
}

export function canTransitionOrderStatus(
  currentStatus: OrderStatus,
  nextStatus: OrderStatus,
): boolean {
  return ORDER_STATUS_TRANSITIONS[currentStatus].includes(nextStatus);
}

export function canApplyOrderStateVersion(
  currentVersion: number,
  incomingVersion: number,
): boolean {
  return (
    Number.isInteger(currentVersion) &&
    Number.isInteger(incomingVersion) &&
    incomingVersion > currentVersion
  );
}

export function createOrderState(input: OrderState): OrderState {
  return {
    orderId: input.orderId,
    status: input.status,
    version: input.version,
    updatedAt: input.updatedAt,
    lastEventId: input.lastEventId,
  };
}

export function isOrderState(input: unknown): input is OrderState {
  if (!isRecord(input)) {
    return false;
  }

  return (
    typeof input.orderId === 'string' &&
    input.orderId.trim().length > 0 &&
    isOrderStatus(input.status) &&
    typeof input.version === 'number' &&
    Number.isInteger(input.version) &&
    input.version >= 1 &&
    isValidTimestamp(input.updatedAt) &&
    typeof input.lastEventId === 'string' &&
    input.lastEventId.trim().length > 0
  );
}

// === ARCHIVO: api/src/domain/models/order-event.model.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
// Evento de dominio de una orden. Las reglas de forma del evento viven aquí
// para que el adaptador Kafka y el endpoint HTTP compartan exactamente la misma validación.

import { isOrderStatus, type OrderStatus } from './order-state.model';

export interface OrderEvent {
  eventId: string;
  orderId: string;
  status: OrderStatus;
  version: number;
  occurredAt: string;
  payload?: Record<string, unknown>;
}

export type OrderDomainEvent = OrderEvent;

export interface OrderEventRecordContext {
  topic: string;
  partition: number;
  offset: string;
  key?: string;
  receivedAt: string;
}

export interface ReceivedOrderEvent {
  event: OrderEvent;
  context: OrderEventRecordContext;
}

export interface OrderEventValidationIssue {
  field: string;
  message: string;
}

const ISO_DATE_TIME_PATTERN =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,9})?(?:Z|[+-]\d{2}:\d{2})$/;

export function isPlainRecord(value: unknown): value is Record<string, unknown> {
  throw new Error('TODO(reto): isPlainRecord');
}

export function isValidOrderEventTimestamp(value: unknown): value is string {
  throw new Error('TODO(reto): isValidOrderEventTimestamp');
}

export function validateOrderEvent(input: unknown): OrderEventValidationIssue[] {
  throw new Error('TODO(reto): validateOrderEvent');
}

export function isOrderEvent(input: unknown): input is OrderEvent {
  return validateOrderEvent(input).length === 0;
}

export function createOrderEvent(input: OrderEvent): OrderEvent {
  throw new Error('TODO(reto): createOrderEvent');
}

export function getOrderEventPartitionKey(event: OrderEvent): string {
  throw new Error('TODO(reto): getOrderEventPartitionKey');
}

export function isSameOrderEvent(left: OrderEvent, right: OrderEvent): boolean {
  return left.eventId === right.eventId && left.orderId === right.orderId;
}

// === ARCHIVO: api/src/domain/models/publish-order-event-request.model.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
// Solicitud de publicación de un evento de orden recibida por HTTP.
// La validación de forma se delega en el modelo de evento para no duplicar reglas.

import {
  isPlainRecord,
  isValidOrderEventTimestamp,
  type OrderEvent,
} from './order-event.model';
import { isOrderStatus, type OrderStatus } from './order-state.model';

export interface PublishOrderEventRequest {
  eventId: string;
  orderId: string;
  status: string;
  version: number;
  occurredAt: string;
  payload?: Record<string, unknown>;
}

export interface PublishOrderEventBatchRequest {
  events: PublishOrderEventRequest[];
}

export interface PublishOrderEventFieldError {
  field: string;
  code: string;
  message: string;
}

export type PublishOrderEventRequestValidationResult =
  | {
      valid: true;
      value: PublishOrderEventRequest;
      event: OrderEvent;
    }
  | {
      valid: false;
      errors: readonly PublishOrderEventFieldError[];
    };

export class PublishOrderEventValidationError extends Error {
  readonly errors: readonly PublishOrderEventFieldError[];

  constructor(errors: readonly PublishOrderEventFieldError[]) {
    super('La solicitud de publicación contiene campos inválidos.');
    this.name = 'PublishOrderEventValidationError';
    this.errors = [...errors];
    Object.setPrototypeOf(this, PublishOrderEventValidationError.prototype);
  }
}

function readIdentifier(
  input: Record<string, unknown>,
  field: 'eventId' | 'orderId',
  errors: PublishOrderEventFieldError[],
): string | undefined {
  throw new Error('TODO(reto): readIdentifier');
}

export function validatePublishOrderEventRequest(
  input: unknown,
): PublishOrderEventRequestValidationResult {
  throw new Error('TODO(reto): validatePublishOrderEventRequest');
}

export function toOrderEvent(request: PublishOrderEventRequest): OrderEvent {
  throw new Error('TODO(reto): toOrderEvent');
}

export function parsePublishOrderEventRequest(input: unknown): OrderEvent {
  throw new Error('TODO(reto): parsePublishOrderEventRequest');
}

export function isValidPublishOrderEventRequest(
  input: unknown,
): input is PublishOrderEventRequest {
  return validatePublishOrderEventRequest(input).valid;
}

export const validatePublishOrderEvent = validatePublishOrderEventRequest;

// === ARCHIVO: api/src/domain/models/event-publication-receipt.model.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
// Acuse de publicación devuelto al cliente HTTP tras confirmar el broker.
// Los metadatos del broker se normalizan aquí antes de salir del dominio.

import {
  isPlainRecord,
  isValidOrderEventTimestamp,
} from './order-event.model';

export interface EventPublicationReceipt {
  eventId: string;
  orderId: string;
  topic: string;
  partition: number;
  offset: string;
  publishedAt: string;
}

export type PublicationReceipt = EventPublicationReceipt;

export interface KafkaPublicationMetadata {
  topic: string;
  partition: number;
  offset: string;
  timestamp?: string;
}

export function isEventPublicationReceipt(
  input: unknown,
): input is EventPublicationReceipt {
  throw new Error('TODO(reto): isEventPublicationReceipt');
}

export function createEventPublicationReceipt(
  input: EventPublicationReceipt,
): EventPublicationReceipt {
  throw new Error('TODO(reto): createEventPublicationReceipt');
}

function resolveBrokerTimestamp(timestamp: string | undefined): string | undefined {
  throw new Error('TODO(reto): resolveBrokerTimestamp');
}

export function toEventPublicationReceipt(
  eventId: string,
  orderId: string,
  metadata: KafkaPublicationMetadata,
  publishedAt: Date = new Date(),
): EventPublicationReceipt {
  throw new Error('TODO(reto): toEventPublicationReceipt');
}

export function belongsToOrder(
  receipt: EventPublicationReceipt,
  orderId: string,
): boolean {
  throw new Error('TODO(reto): belongsToOrder');
}

// === ARCHIVO: api/src/adapters/outbound/kafka/kafka-order-events.gateway.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { Inject, Injectable, Logger, OnModuleDestroy, Optional } from '@nestjs/common';
import type { KafkaConnectionConfig } from '../../../config/kafka-connection.config';
import {
  isPlainRecord,
  isValidOrderEventTimestamp,
  type OrderEvent,
} from '../../../domain/models/order-event.model';
import { isOrderStatus, type OrderStatus } from '../../../domain/models/order-state.model';
import {
  ORDER_EVENT_INTAKE,
  type OrderEventIntake,
} from '../../../domain/ports/order-event-intake.port';

export interface KafkaProducerRecord {
  topic: string;
  messages: Array<{
    key?: string;
    value: string;
    headers?: Record<string, string>;
  }>;
  acks?: number;
  timeout?: number;
}

export interface KafkaRecordMetadata {
  topic?: string;
  topicName?: string;
  partition: number;
  offset?: string;
  baseOffset?: string;
  errorCode?: number;
  timestamp?: string;
  logAppendTime?: string;
}

export interface KafkaProducerClient {
  connect(): Promise<void>;
  disconnect(): Promise<void>;
  send(record: KafkaProducerRecord): Promise<KafkaRecordMetadata[]>;
}

export interface KafkaIncomingMessage {
  offset: string;
  key?: Buffer | string | null;
  value?: Buffer | string | null;
  timestamp?: string;
  headers?: Record<string, unknown>;
}

export interface KafkaEachMessagePayload {
  topic: string;
  partition: number;
  message: KafkaIncomingMessage;
  heartbeat?(): Promise<void>;
}

export interface KafkaConsumerClient {
  connect(): Promise<void>;
  subscribe(subscription: { topic: string; fromBeginning?: boolean }): Promise<void>;
  run(config: {
    autoCommit?: boolean;
    eachMessage: (payload: KafkaEachMessagePayload) => Promise<void>;
  }): Promise<void>;
  stop(): Promise<void>;
  disconnect(): Promise<void>;
  commitOffsets?(
    offsets: Array<{ topic: string; partition: number; offset: string }>,
  ): Promise<void>;
  resolveOffset?(topic: string, partition: number, offset: string): void;
}

export interface KafkaClient {
  producer(): KafkaProducerClient;
  consumer(config: { groupId: string }): KafkaConsumerClient;
}

export interface KafkaRetryPolicy {
  retries: number;
  initialRetryTimeMs: number;
  maxRetryTimeMs: number;
  factor: number;
}

export interface KafkaOrderEventsGatewayOptions {
  topic: string;
  deadLetterTopic: string;
  groupId: string;
  fromBeginning: boolean;
  retry: KafkaRetryPolicy;
}

export type KafkaGatewayState =
  | 'idle'
  | 'starting'
  | 'running'
  | 'degraded'
  | 'stopped';

export class KafkaUnavailableError extends Error {
  readonly code = 'KAFKA_UNAVAILABLE';

  constructor(message = 'Kafka no está disponible para confirmar la publicación.') {
    super(message);
    this.name = 'KafkaUnavailableError';
    Object.setPrototypeOf(this, KafkaUnavailableError.prototype);
  }
}

type UnknownRecord = Record<string, unknown>;
type AnyMethod = (...args: unknown[]) => unknown;

const INTAKE_METHODS = [
  'handle',
  'ingest',
  'process',
  'consume',
  'accept',
  'onEvent',
  'onOrderEvent',
  'project',
] as const;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function findMethod(target: unknown, names: readonly string[]): AnyMethod | undefined {
  if (
    (typeof target !== 'object' && typeof target !== 'function') ||
    target === null
  ) {
    return undefined;
  }

  const record = target as UnknownRecord;
  for (const name of names) {
    const candidate = record[name];
    if (typeof candidate === 'function') {
      return candidate as AnyMethod;
    }
  }

  return undefined;
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function delay(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

function readEnvironment(name: string, fallback: string): string {
  const value = process.env[name];
  return typeof value === 'string' && value.trim().length > 0
    ? value.trim()
    : fallback;
}

function defaultOptions(): KafkaOrderEventsGatewayOptions {
  return {
    topic: readEnvironment('KAFKA_ORDER_EVENTS_TOPIC', 'orders.events'),
    deadLetterTopic: readEnvironment('KAFKA_DEAD_LETTER_TOPIC', 'orders.events.dlq'),
    groupId: readEnvironment('KAFKA_CONSUMER_GROUP_ID', 'orders-state-projector'),
    fromBeginning: false,
    retry: {
      retries: 8,
      initialRetryTimeMs: 300,
      maxRetryTimeMs: 30_000,
      factor: 2,
    },
  };
}

function looksLikeIntake(value: unknown): value is OrderEventIntake {
  return findMethod(value, INTAKE_METHODS) !== undefined;
}

function decodeOrderEvent(raw: string): OrderEvent | undefined {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return undefined;
  }

  if (!isPlainRecord(parsed)) {
    return undefined;
  }

  const eventId = parsed.eventId;
  const orderId = parsed.orderId;
  const status = parsed.status;
  const version = parsed.version;
  const occurredAt = parsed.occurredAt;

  if (typeof eventId !== 'string' || eventId.trim().length === 0) {
    return undefined;
  }
  if (typeof orderId !== 'string' || orderId.trim().length === 0) {
    return undefined;
  }
  if (typeof status !== 'string' || !isOrderStatus(status.trim())) {
    return undefined;
  }
  if (
    typeof version !== 'number' ||
    !Number.isInteger(version) ||
    version < 1
  ) {
    return undefined;
  }
  if (!isValidOrderEventTimestamp(occurredAt)) {
    return undefined;
  }

  let payload: Record<string, unknown> | undefined;
  if (parsed.payload !== undefined) {
    if (!isPlainRecord(parsed.payload)) {
      return undefined;
    }
    payload = { ...parsed.payload };
  }

  return {
    eventId: eventId.trim(),
    orderId: orderId.trim(),
    status: status.trim() as OrderStatus,
    version,
    occurredAt,
    ...(payload !== undefined ? { payload } : {}),
  };
}

function readRawValue(message: KafkaIncomingMessage): string | undefined {
  const value = message.value;
  if (value === undefined || value === null) {
    return undefined;
  }
  return Buffer.isBuffer(value) ? value.toString('utf8') : String(value);
}

@Injectable()
export class KafkaOrderEventsGateway implements OnModuleDestroy {
  private readonly logger = new Logger(KafkaOrderEventsGateway.name);
  private readonly client?: KafkaClient;
  private readonly intake?: OrderEventIntake;
  private readonly options: KafkaOrderEventsGatewayOptions;

  private producer?: KafkaProducerClient;
  private consumer?: KafkaConsumerClient;
  private state: KafkaGatewayState = 'idle';
  private healthy = false;
  private running = false;
  private starting = false;
  private stopping = false;
  private readonly inFlight = new Set<Promise<void>>();

  constructor(
    @Optional() client?: KafkaClient,
    @Optional()
    @Inject(ORDER_EVENT_INTAKE)
    second?: OrderEventIntake | KafkaConnectionConfig,
    @Optional() third?: KafkaConnectionConfig | OrderEventIntake,
    @Optional() options: Partial<KafkaOrderEventsGatewayOptions> = {},
  ) {
    this.client = client;

    const secondIsIntake = looksLikeIntake(second);
    const thirdIsIntake = looksLikeIntake(third);

    if (secondIsIntake) {
      this.intake = second;
      this.options = this.resolveOptions(
        isRecord(third) ? (third as KafkaConnectionConfig) : undefined,
        options,
      );
    } else if (thirdIsIntake) {
      this.intake = third;
      this.options = this.resolveOptions(
        isRecord(second) ? (second as KafkaConnectionConfig) : undefined,
        options,
      );
    } else {
      const connection = isRecord(second)
        ? (second as KafkaConnectionConfig)
        : isRecord(third)
          ? (third as KafkaConnectionConfig)
          : undefined;
      this.options = this.resolveOptions(connection, options);
    }
  }

  async start(): Promise<void> {
    throw new Error('TODO(reto): start');
  }

  async stop(): Promise<void> {
    throw new Error('TODO(reto): stop');
  }

  async publish(event: OrderEvent): Promise<void> {
    throw new Error('TODO(reto): publish');
  }\n\n  isHealthy(): boolean {
    throw new Error('TODO(reto): isHealthy');
  }\n\n  isRunning(): boolean {
              throw new Error('TODO(reto): isRunning');
            }\n\n  getConnectionState(): KafkaGatewayState {
              throw new Error('TODO(reto): getConnectionState');
            }\n\n  async onModuleDestroy(): Promise<void> {\n    await this.stop();\n  }\n\n  private resolveOptions(\n    connection: KafkaConnectionConfig | undefined,\n    overrides: Partial<KafkaOrderEventsGatewayOptions>,\n  ): KafkaOrderEventsGatewayOptions {\n    const defaults = defaultOptions();\n    const connectionRetry = connection?.retry;\n    const retry = overrides.retry;\n\n    return {\n      topic: overrides.topic ?? defaults.topic,\n      deadLetterTopic: overrides.deadLetterTopic ?? defaults.deadLetterTopic,\n      groupId: overrides.groupId ?? defaults.groupId,\n      fromBeginning: overrides.fromBeginning ?? defaults.fromBeginning,\n      retry: {\n        retries:\n          retry?.retries ?? connectionRetry?.retries ?? defaults.retry.retries,\n        initialRetryTimeMs:\n          retry?.initialRetryTimeMs ??\n          connectionRetry?.initialRetryTime ??\n          defaults.retry.initialRetryTimeMs,\n        maxRetryTimeMs:\n          retry?.maxRetryTimeMs ??\n          connectionRetry?.maxRetryTime ??\n          defaults.retry.maxRetryTimeMs,\n        factor:\n          retry?.factor ?? connectionRetry?.factor ?? defaults.retry.factor,\n      },\n    };\n  }\n\n  private async ensureProducer(): Promise<KafkaProducerClient> {
              throw new Error('TODO(reto): ensureProducer');
            }\n\n  private async connectWithRetry(\n    label: string,\n    operation: () => Promise<void>,\n  ): Promise<boolean> {
              throw new Error('TODO(reto): connectWithRetry');
            }\n\n  private async onKafkaMessage(payload: KafkaEachMessagePayload): Promise<void> {
              throw new Error('TODO(reto): onKafkaMessage');
            }\n\n  private async processKafkaMessage(\n    payload: KafkaEachMessagePayload,\n  ): Promise<void> {
              throw new Error('TODO(reto): processKafkaMessage');
            }\n\n  private async rejectInvalidPayload(\n    topic: string,\n    partition: number,\n    offset: string,\n    raw: string | undefined,\n    reason: string,\n  ): Promise<void> {
              throw new Error('TODO(reto): rejectInvalidPayload');
            }\n\n  private async deliverToIntake(event: OrderEvent): Promise<void> {
              throw new Error('TODO(reto): deliverToIntake');
            }\n\n  private async commitOffset(\n    topic: string,\n    partition: number,\n    offset: string,\n  ): Promise<void> {
              throw new Error('TODO(reto): commitOffset');
            }\n}\n<<<END FILE>>>\n<<<FILE path="src/acceptance/f1.test.ts">>>
import { Logger } from '@nestjs/common';\nimport type { OrderEvent } from '../domain/models/order-event.model';\nimport type { OrderEventIntake } from '../domain/ports/order-event-intake.port';\nimport {\n  KafkaOrderEventsGateway,\n  type KafkaConsumerClient,\n  type KafkaEachMessagePayload,\n  type KafkaIncomingMessage,\n  type KafkaOrderEventsGatewayOptions,\n  type KafkaProducerClient,\n  type KafkaProducerRecord,\n  type KafkaRecordMetadata,\n  type KafkaClient,\n} from '../adapters/outbound/kafka/kafka-order-events.gateway';\n\nclass FakeProducer implements KafkaProducerClient {\n  readonly sent: KafkaProducerRecord[] = [];\n  connectError?: Error;\n  connected = false;\n  disconnected = false;\n\n  async connect(): Promise<void> {\n    if (this.connectError) {\n      throw this.connectError;\n    }\n    this.connected = true;\n  }\n\n  async disconnect(): Promise<void> {\n    this.disconnected = true;\n    this.connected = false;\n  }\n\n  async send(record: KafkaProducerRecord): Promise<KafkaRecordMetadata[]> {\n    this.sent.push(record);\n    return [\n      {\n        topicName: record.topic,\n        partition: 0,\n        errorCode: 0,\n        baseOffset: '42',\n        logAppendTime: String(Date.parse('2024-01-01T00:00:01.000Z')),\n      },\n    ];\n  }\n}\n\nclass FakeConsumer implements KafkaConsumerClient {\n  readonly committed: Array<{\n    topic: string;\n    partition: number;\n    offset: string;\n  }> = [];\n  connectError?: Error;\n  connected = false;\n  stopCalled = false;\n  disconnected = false;\n  private handler?: (payload: KafkaEachMessagePayload) => Promise<void>;\n\n  async connect(): Promise<void> {\n    if (this.connectError) {\n      throw this.connectError;\n    }\n    this.connected = true;\n  }\n\n  async subscribe(_subscription: {\n    topic: string;\n    fromBeginning?: boolean;\n  }): Promise<void> {\n    return undefined;\n  }\n\n  async run(config: {\n    autoCommit?: boolean;\n    eachMessage: (payload: KafkaEachMessagePayload) => Promise<void>;\n  }): Promise<void> {\n    this.handler = config.eachMessage;\n  }\n\n  async stop(): Promise<void> {
  throw new Error('TODO(reto): stop');
}\n\n  async disconnect(): Promise<void> {\n    this.disconnected = true;\n    this.connected = false;\n  }\n\n  async commitOffsets(\n    offsets: Array<{ topic: string; partition: number; offset: string }>,\n  ): Promise<void> {\n    this.committed.push(...offsets);\n  }\n\n  async emit(\n    message: KafkaIncomingMessage,\n    topic = 'orders.events',\n    partition = 0,\n  ): Promise<void> {\n    if (!this.handler) {\n      throw new Error('El consumidor no fue iniciado.');\n    }\n    await this.handler({ topic, partition, message });\n  }\n}\n\nclass FakeKafkaClient implements KafkaClient {\n  readonly producerClient: FakeProducer;\n  readonly consumerClient: FakeConsumer;\n\n  constructor(options: { producerConnectError?: Error } = {}) {\n    this.producerClient = new FakeProducer();\n    this.producerClient.connectError = options.producerConnectError;\n    this.consumerClient = new FakeConsumer();\n  }\n\n  producer(): FakeProducer {\n    return this.producerClient;\n  }\n\n  consumer(): FakeConsumer {\n    return this.consumerClient;\n  }\n}\n\nfunction validEvent(): OrderEvent {\n  return {\n    eventId: 'evt-1',\n    orderId: 'order-1',\n    status: 'CONFIRMED',\n    version: 2,\n    occurredAt: '2024-01-01T00:00:00.000Z',\n    payload: { total: 125000, currency: 'COP' },\n  };\n}\n\nfunction kafkaMessage(event: OrderEvent, offset: string): KafkaIncomingMessage {\n  return {\n    offset,\n    key: Buffer.from(event.orderId),\n    value: Buffer.from(JSON.stringify(event)),\n    timestamp: String(Date.parse(event.occurredAt)),\n  };\n}\n\nfunction flushImmediate(): Promise<void> {\n  return new Promise((resolve) => setImmediate(resolve));\n}\n\nfunction buildGateway(\n  client: FakeKafkaClient,\n  handle: (event: OrderEvent) => Promise<void>,\n  options: Partial<KafkaOrderEventsGatewayOptions> = {},\n): KafkaOrderEventsGateway {\n  const intake = { handle } as unknown as OrderEventIntake;\n  return new KafkaOrderEventsGateway(client, intake, undefined, {\n    topic: 'orders.events',\n    deadLetterTopic: 'orders.events.dlq',\n    groupId: 'orders-state-projector-test',\n    fromBeginning: false,\n    ...options,\n  });\n}\n\ndescribe('KafkaOrderEventsGateway', () => {\n  afterEach(() => {\n    jest.restoreAllMocks();\n  });\n\n  it('publica un evento valido con la orden como clave', async () => {\n    const client = new FakeKafkaClient();\n    const handle = jest.fn(async (_event: OrderEvent): Promise<void> => undefined);\n    const gateway = buildGateway(client, handle);\n    const event = validEvent();\n\n    await gateway.publish(event);\n\n    expect(client.producerClient.sent).toHaveLength(1);\n    const record = client.producerClient.sent[0];\n    expect(record.topic).toBe('orders.events');\n    expect(record.messages[0].key).toBe('order-1');\n    expect(JSON.parse(record.messages[0].value)).toEqual(event);\n    expect(record.messages[0].headers).toMatchObject({ eventId: 'evt-1' });\n  });\n\n  it('entrega un evento consumido al puerto de entrada', async () => {\n    const client = new FakeKafkaClient();\n    const handle = jest.fn(async (_event: OrderEvent): Promise<void> => undefined);\n    const gateway = buildGateway(client, handle);\n    const event = validEvent();\n    await gateway.start();\n\n    await client.consumerClient.emit(kafkaMessage(event, '7'));\n\n    expect(handle).toHaveBeenCalledTimes(1);\n    expect(handle.mock.calls[0][0]).toEqual(event);\n    expect(client.consumerClient.committed).toEqual([\n      { topic: 'orders.events', partition: 0, offset: '8' },\n    ]);\n  });\n\n  it('rechaza un payload que no se puede decodificar', async () => {\n    const errorSpy = jest\n      .spyOn(Logger.prototype, 'error')\n      .mockImplementation(() => undefined);\n    const client = new FakeKafkaClient();\n    const handle = jest.fn(async (_event: OrderEvent): Promise<void> => undefined);\n    const gateway = buildGateway(client, handle);\n    await gateway.start();\n\n    await client.consumerClient.emit({\n      offset: '9',\n      value: Buffer.from('{json-invalido'),\n    });\n\n    expect(handle).not.toHaveBeenCalled();\n    const logged = errorSpy.mock.calls.flat().join(' ');\n    expect(logged).toContain('topic=orders.events');\n    expect(logged).toContain('partition=0');\n    expect(logged).toContain('offset=9');\n    expect(client.consumerClient.committed).toEqual([\n      { topic: 'orders.events', partition: 0, offset: '10' },\n    ]);\n  });\n\n  it('no confirma un evento que el nucleo no acepto', async () => {\n    jest.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);\n    const client = new FakeKafkaClient();\n    const handle = jest.fn(async (_event: OrderEvent): Promise<void> => {\n      throw new Error('fallo del núcleo');\n    });\n    const gateway = buildGateway(client, handle);\n    const event = validEvent();\n    await gateway.start();\n\n    await expect(\n      client.consumerClient.emit(kafkaMessage(event, '11')),\n    ).rejects.toThrow('fallo del núcleo');\n    expect(client.consumerClient.committed).toHaveLength(0);\n  });\n\n  it('reintenta la conexion ante un broker no disponible', async () => {\n    jest.spyOn(Logger.prototype, 'warn').mockImplementation(() => undefined);\n    jest.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);\n    const client = new FakeKafkaClient({\n      producerConnectError: new Error('broker no disponible'),\n    });\n    const handle = jest.fn(async (_event: OrderEvent): Promise<void> => undefined);\n    const gateway = buildGateway(client, handle, {\n      retry: {\n        retries: 2,\n        initialRetryTimeMs: 1,\n        maxRetryTimeMs: 2,\n        factor: 2,\n      },\n    });\n\n    await expect(gateway.start()).resolves.toBeUndefined();\n\n    expect(gateway.isHealthy()).toBe(false);\n    expect(gateway.getConnectionState()).not.toBe('running');\n  });\n\n  it('detiene el consumo sin perder mensajes en curso', async () => {\n    const client = new FakeKafkaClient();\n    let release: (() => void) | undefined;\n    const gate = new Promise<void>((resolve) => {\n      release = resolve;\n    });\n    const handle = jest.fn(async (_event: OrderEvent): Promise<void> => {\n      await gate;\n    });\n    const gateway = buildGateway(client, handle);\n    const event = validEvent();\n    await gateway.start();\n\n    const emitPromise = client.consumerClient.emit(kafkaMessage(event, '3'));\n    await flushImmediate();\n\n    let stopResolved = false;\n    const stopPromise = gateway.stop().then(() => {\n      stopResolved = true;\n    });\n    await flushImmediate();\n    expect(stopResolved).toBe(false);\n\n    release?.();\n    await emitPromise;\n    await stopPromise;\n\n    expect(client.consumerClient.stopCalled).toBe(true);\n    expect(client.consumerClient.disconnected).toBe(true);\n    expect(client.producerClient.disconnected).toBe(true);\n  });\n});\n<<<END FILE>>>\n<<<FILE path=\"src/domain/services/order-state-projector.ts\">>>\nimport { Injectable, Logger, Optional } from '@nestjs/common';\nimport {\n  isValidOrderEventTimestamp,\n  type OrderEvent,\n} from '../models/order-event.model';\nimport { isOrderStatus, type OrderState, type OrderStatus } from '../models/order-state.model';\nimport {\n  InvalidOrderEventError,\n  OrderDomainError,\n} from '../models/order-domain.errors';\nimport type { OrderStateObserver } from '../ports/order-state-observer.port';\nimport type { OrderStateStore } from '../ports/order-state-store.port';\n\ntype UnknownRecord = Record<string, unknown>;\ntype AnyMethod = (...args: unknown[]) => unknown;\n\nconst STORE_READ_METHODS = [\n  'findByOrderId',\n  'findById',\n  'getById',\n  'getOrderState',\n  'findOne',\n  'load',\n  'find',\n  'get',\n  'read',\n] as const;\n\nconst STORE_WRITE_METHODS = [\n  'save',\n  'upsert',\n  'put',\n  'write',\n  'persist',\n  'store',\n  'set',\n] as const;\n\nconst STORE_BATCH_METHODS = ['saveBatch', 'saveAll', 'writeBatch'] as const;\n\nconst STORE_SNAPSHOT_METHODS = [\n  'findAll',\n  'getAll',\n  'getSnapshot',\n  'snapshot',\n  'listAll',\n  'list',\n  'values',\n  'all',\n] as const;\n\nconst OBSERVER_METHODS = [\n  'notify',\n  'publish',\n  'emit',\n  'next',\n  'onStateChanged',\n  'onStateChange',\n  'notifyStateChanged',\n  'publishState',\n  'broadcast',\n  'send',\n  'update',\n] as const;\n\nconst VALID_TRANSITIONS: Readonly<Record<string, readonly string[]>> = {\n  CREATED: ['CONFIRMED', 'CANCELLED'],\n  CONFIRMED: ['IN_PREPARATION', 'CANCELLED'],\n  IN_PREPARATION: ['OUT_FOR_DELIVERY', 'CANCELLED'],\n  OUT_FOR_DELIVERY: ['DELIVERED'],\n  DELIVERED: [],\n  CANCELLED: [],\n};\n\nfunction isRecord(value: unknown): value is UnknownRecord {\n  return typeof value === 'object' && value !== null && !Array.isArray(value);\n}\n\nfunction findMethod(target: unknown, names: readonly string[]): AnyMethod | undefined {\n  if (\n    (typeof target !== 'object' && typeof target !== 'function') ||\n    target === null\n  ) {\n    return undefined;\n  }\n\n  const record = target as UnknownRecord;\n  for (const name of names) {\n    const candidate = record[name];\n    if (typeof candidate === 'function') {\n      return candidate as AnyMethod;\n    }\n  }\n\n  return undefined;\n}\n\nfunction errorMessage(error: unknown): string {\n  return error instanceof Error ? error.message : String(error);\n}\n\nfunction cloneState(state: OrderState): OrderState {\n  return {\n    orderId: state.orderId,\n    status: state.status,\n    version: state.version,\n    updatedAt: state.updatedAt,\n    lastEventId: state.lastEventId,\n  };\n}\n\nfunction normalizeState(value: unknown): OrderState | undefined {\n  if (Array.isArray(value)) {\n    return value.length > 0 ? normalizeState(value[0]) : undefined;\n  }\n  if (!isRecord(value)) {\n    return undefined;\n  }\n  if (\n    typeof value.orderId !== 'string' ||\n    typeof value.status !== 'string' ||\n    typeof value.version !== 'number'\n  ) {\n    return undefined;\n  }\n\n  return {\n    orderId: value.orderId,\n    status: value.status as OrderStatus,\n    version: value.version,\n    updatedAt:\n      typeof value.updatedAt === 'string'\n        ? value.updatedAt\n        : new Date(0).toISOString(),\n    lastEventId:\n      typeof value.lastEventId === 'string' ? value.lastEventId : '',\n  };\n}\n\nfunction normalizeStateList(value: unknown): OrderState[] {\n  if (value instanceof Map) {\n    return [...value.values()]\n      .map((entry) => normalizeState(entry))\n      .filter((entry): entry is OrderState => entry !== undefined);\n  }\n\n  if (Array.isArray(value)) {\n    return value\n      .map((entry) => normalizeState(entry))\n      .filter((entry): entry is OrderState => entry !== undefined);\n  }\n\n  if (isRecord(value)) {\n    if (Array.isArray(value.states)) {\n      return normalizeStateList(value.states);\n    }\n    if (Array.isArray(value.items)) {\n      return normalizeStateList(value.items);\n    }\n  }\n\n  const single = normalizeState(value);\n  return single ? [single] : [];\n}\n\nfunction looksLikeStore(value: unknown): boolean {\n  return (\n    value instanceof Map ||\n    findMethod(value, [\n      ...STORE_READ_METHODS,\n      ...STORE_WRITE_METHODS,\n      ...STORE_BATCH_METHODS,\n      ...STORE_SNAPSHOT_METHODS,\n    ]) !== undefined\n  );\n}\n\nfunction looksLikeObserver(value: unknown): boolean {\n  return findMethod(value, OBSERVER_METHODS) !== undefined;\n}\n\nfunction buildDomainError(\n  ErrorClass: unknown,\n  message: string,\n  positional: unknown[],\n  details: Record<string, unknown>,\n): Error {\n  const Constructor = ErrorClass as new (...args: unknown[]) => Error;\n  try {\n    if (Constructor.length >= 4) {\n      return new Constructor(...positional, message);\n    }\n    if (Constructor.length === 3) {\n      return new Constructor(...positional);\n    }\n    return new Constructor(message, details);\n  } catch {\n    const Fallback = OrderDomainError as unknown as new (\n      ...args: unknown[]\n    ) => Error;\n    return new Fallback(message);\n  }\n}\n\n@Injectable()\nexport class OrderStateProjector {\n  private readonly logger = new Logger(OrderStateProjector.name);\n  private readonly store?: OrderStateStore;\n  private readonly observer?: OrderStateObserver;\n\n  constructor(\n    @Optional() first?: OrderStateStore | OrderStateObserver,\n    @Optional() second?: OrderStateObserver | OrderStateStore,\n  ) {\n    const firstIsStore = looksLikeStore(first);\n    const secondIsStore = looksLikeStore(second);\n    const firstIsObserver = looksLikeObserver(first);\n    const secondIsObserver = looksLikeObserver(second);\n\n    if (firstIsStore && !secondIsStore) {\n      this.store = first as OrderStateStore;\n      this.observer = second as OrderStateObserver | undefined;\n    } else if (secondIsStore && !firstIsStore) {\n      this.store = second as OrderStateStore;\n      this.observer = first as OrderStateObserver | undefined;\n    } else if (firstIsObserver && !secondIsObserver) {\n      this.observer = first as OrderStateObserver;\n      this.store = second as OrderStateStore | undefined;\n    } else {\n      this.store = first as OrderStateStore | undefined;\n      this.observer = second as OrderStateObserver | undefined;\n    }\n  }\n\n  async project(event: OrderEvent): Promise<void> {\n    this.assertValidEvent(event);\n\n    const current = await this.findCurrent(event.orderId);\n    if (current) {\n      if (event.version <= current.version) {\n        this.logger.debug(\n          `Evento ${event.eventId} ignorado: la orden ${event.orderId} ya está en la versión ${current.version}.`,\n        );\n        return;\n      }\n      if (event.eventId === current.lastEventId) {\n        return;\n      }\n      if (!this.isTransitionAllowed(current.status, event.status)) {\n        throw this.invalidTransitionError(current, event);\n      }\n    }\n\n    const next: OrderState = {\n      orderId: event.orderId,\n      status: event.status,\n      version: event.version,\n      updatedAt: event.occurredAt,\n      lastEventId: event.eventId,\n    };\n\n    await this.persist(next);\n    await this.notify(next);\n  }\n\n  async getSnapshot(): Promise<OrderState[]> {\n    const snapshot = await this.readSnapshot();\n    return snapshot.map((state) => cloneState(state));\n  }\n\n  async handle(event: OrderEvent): Promise<void> {\n    await this.project(event);\n  }\n\n  async ingest(event: OrderEvent): Promise<void> {\n    await this.project(event);\n  }\n\n  async process(event: OrderEvent): Promise<void> {\n    await this.project(event);\n  }\n\n  async consume(event: OrderEvent): Promise<void> {\n    await this.project(event);\n  }\n\n  async accept(event: OrderEvent): Promise<void> {\n    await this.project(event);\n  }\n\n  private assertValidEvent(event: OrderEvent): void {\n    const candidate = event as unknown;\n    if (!isRecord(candidate)) {\n      throw this.invalidEventError('El evento de orden no es un objeto válido.', {});\n    }\n\n    if (\n      typeof candidate.eventId !== 'string' ||\n      candidate.eventId.trim().length === 0 ||\n      typeof candidate.orderId !== 'string' ||\n      candidate.orderId.trim().length === 0 ||\n      typeof candidate.status !== 'string' ||\n      !isOrderStatus(candidate.status) ||\n      typeof candidate.version !== 'number' ||\n      !Number.isInteger(candidate.version) ||\n      candidate.version < 1 ||\n      !isValidOrderEventTimestamp(candidate.occurredAt)\n    ) {\n      throw this.invalidEventError(\n        'El evento de orden no cumple el contrato mínimo.',\n        candidate,\n      );\n    }\n  }\n\n  private isTransitionAllowed(current: string, next: string): boolean {\n    const allowed = VALID_TRANSITIONS[current];\n    if (!allowed) {\n      return false;\n    }\n    return allowed.includes(next);\n  }\n\n  private invalidEventError(message: string, details: UnknownRecord): Error {\n    return buildDomainError(InvalidOrderEventError, message, [], details);\n  }\n\n  private invalidTransitionError(\n    current: OrderState,\n    event: OrderEvent,\n  ): Error {\n    const message = `Transición inválida para la orden ${event.orderId}: ${current.status} → ${event.status} en la versión ${event.version}.`;\n    return buildDomainError(\n      InvalidOrderEventError,\n      message,\n      [event.orderId, current.status, event.status],\n      {\n        orderId: event.orderId,\n        currentStatus: current.status,\n        nextStatus: event.status,\n        currentVersion: current.version,\n        incomingVersion: event.version,\n        eventId: event.eventId,\n      },\n    );\n  }\n\n  private async findCurrent(orderId: string): Promise<OrderState | undefined> {\n    const store = this.store as unknown;\n    if (store instanceof Map) {\n      return normalizeState(store.get(orderId));\n    }\n\n    const method = findMethod(store, STORE_READ_METHODS);\n    if (!method) {\n      const snapshot = await this.readSnapshot();\n      return snapshot.find((state) => state.orderId === orderId);\n    }\n\n    return normalizeState(await method.call(store, orderId));\n  }\n\n  private async persist(state: OrderState): Promise<void> {\n    const store = this.store as unknown;\n    if (!store) {\n      throw new Error(\n        'No hay un puerto OrderStateStore configurado para persistir la proyección.',\n      );\n    }\n\n    if (store instanceof Map) {\n      store.set(state.orderId, cloneState(state));\n      return;\n    }\n\n    const save = findMethod(store, STORE_WRITE_METHODS);\n    if (save) {\n      const result = await save.call(store, cloneState(state));\n      if (\n        isRecord(result) &&\n        (result.success === false || result.ok === false)\n      ) {\n        throw new Error(\n          `El almacén de estados rechazó la escritura de la orden ${state.orderId}.`,\n        );\n      }\n      return;\n    }\n\n    const saveBatch = findMethod(store, STORE_BATCH_METHODS);\n    if (saveBatch) {\n      await saveBatch.call(store, [cloneState(state)]);\n      return;\n    }\n\n    throw new Error(\n      'El puerto OrderStateStore no expone una operación de escritura.',\n    );\n  }\n\n  private async notify(state: OrderState): Promise<void> {\n    if (!this.observer) {\n      this.logger.warn(\n        'No hay un observador de estados configurado; la proyección queda persistida sin notificación.',\n      );\n      return;\n    }\n\n    const method = findMethod(this.observer, OBSERVER_METHODS);\n    if (!method) {\n      throw new Error(\n        'El puerto OrderStateObserver no expone una operación de notificación.',\n      );\n    }\n\n    try {\n      await method.call(this.observer, cloneState(state));\n    } catch (error) {\n      this.logger.error(\n        `Fallo la notificación de la orden ${state.orderId}: ${errorMessage(error)}`,\n      );\n      throw error;\n    }\n  }\n\n  private async readSnapshot(): Promise<OrderState[]> {\n    const store = this.store as unknown;\n    if (store instanceof Map) {\n      return normalizeStateList(store);\n    }\n\n    const method = findMethod(store, STORE_SNAPSHOT_METHODS);\n    if (!method) {\n      return [];\n    }\n\n    return normalizeStateList(await method.call(store));\n  }\n}\n<<<END FILE>>>\n<<<FILE path=\"src/adapters/inbound/http/orders-http.controller.ts\">>>\nimport {\n  Controller,\n  Get,\n  Inject,\n  Logger,\n  Optional,\n  Post,\n  Req,\n  Res,\n} from '@nestjs/common';\nimport type { Request, Response } from 'express';\nimport type { EventPublicationReceipt } from '../../../domain/models/event-publication-receipt.model';\nimport { InvalidOrderEventError } from '../../../domain/models/order-domain.errors';\nimport {\n  isValidOrderEventTimestamp,\n  type OrderEvent,\n} from '../../../domain/models/order-event.model';\nimport type { OrderState } from '../../../domain/models/order-state.model';\nimport {\n  PublishOrderEventValidationError,\n  validatePublishOrderEventRequest,\n} from '../../../domain/models/publish-order-event-request.model';\nimport type { OrderEventPublisher } from '../../../domain/ports/order-event-publisher.port';\nimport {\n  ORDER_STATE_QUERY,\n  type OrderStateQuery,\n} from '../../../domain/ports/order-state-query.port';\nimport { OrderStateStreamHub } from '../../outbound/realtime/order-state-stream.hub';\nimport type { SseConnection } from './sse-connection.model';\n\ntype UnknownRecord = Record<string, unknown>;\ntype AnyMethod = (...args: unknown[]) => unknown;\n\ninterface HttpResponseLike {\n  statusCode?: number;\n  status?(code: number): unknown;\n  json?(payload: unknown): unknown;\n  send?(payload: unknown): unknown;\n  end?(payload?: unknown): unknown;\n  set?(headers: Record<string, string>): unknown;\n  setHeader?(name: string, value: string): unknown;\n  write?(chunk: string): unknown;\n  flushHeaders?(): unknown;\n  on?(event: string, listener: () => void): unknown;\n}\n\nconst PUBLISHER_METHODS = [\n  'publish',\n  'publishEvent',\n  'publishOrderEvent',\n  'send',\n  'emit',\n  'dispatch',\n] as const;\n\nconst QUERY_METHODS = [\n  'getSnapshot',\n  'findAll',\n  'getAll',\n  'snapshot',\n  'list',\n  'getStates',\n  'listAll',\n] as const;\n\nconst HUB_CONNECTION_METHODS = [\n  'addConnection',\n  'registerConnection',\n  'addClient',\n  'register',\n  'attach',\n] as const;\n\nconst HUB_REMOVAL_METHODS = [\n  'removeConnection',\n  'unregisterConnection',\n  'removeClient',\n  'unregister',\n  'detach',\n  'remove',\n] as const;\n\nconst HUB_SUBSCRIBE_METHODS = [\n  'subscribe',\n  'addListener',\n  'on',\n  'observe',\n  'subscribeToStates',\n] as const;\n\nfunction isRecord(value: unknown): value is UnknownRecord {\n  return typeof value === 'object' && value !== null && !Array.isArray(value);\n}\n\nfunction findMethod(target: unknown, names: readonly string[]): AnyMethod | undefined {\n  if (\n    (typeof target !== 'object' && typeof target !== 'function') ||\n    target === null\n  ) {\n    return undefined;\n  }\n\n  const record = target as UnknownRecord;\n  for (const name of names) {\n    const candidate = record[name];\n    if (typeof candidate === 'function') {\n      return candidate as AnyMethod;\n    }\n  }\n\n  return undefined;\n}\n\nfunction errorMessage(error: unknown): string {\n  return error instanceof Error ? error.message : String(error);\n}\n\nfunction normalizeState(value: unknown): OrderState | undefined {\n  if (!isRecord(value)) {\n    return undefined;\n  }\n  if (\n    typeof value.orderId !== 'string' ||\n    typeof value.status !== 'string' ||\n    typeof value.version !== 'number'\n  ) {\n    return undefined;\n  }\n\n  return {\n    orderId: value.orderId,\n    status: value.status as OrderState['status'],\n    version: value.version,\n    updatedAt:\n      typeof value.updatedAt === 'string'\n        ? value.updatedAt\n        : new Date(0).toISOString(),\n    lastEventId:\n      typeof value.lastEventId === 'string' ? value.lastEventId : '',\n  };\n}\n\nfunction normalizeStateList(value: unknown): OrderState[] {\n  if (value instanceof Map) {\n    return [...value.values()]\n      .map((entry) => normalizeState(entry))\n      .filter((entry): entry is OrderState => entry !== undefined);\n  }\n\n  if (Array.isArray(value)) {\n    return value\n      .map((entry) => normalizeState(entry))\n      .filter((entry): entry is OrderState => entry !== undefined);\n  }\n\n  if (isRecord(value)) {\n    if (Array.isArray(value.states)) {\n      return normalizeStateList(value.states);\n    }\n    if (Array.isArray(value.items)) {\n      return normalizeStateList(value.items);\n    }\n  }\n\n  const single = normalizeState(value);\n  return single ? [single] : [];\n}\n\nfunction looksLikeQuery(value: unknown): boolean {\n  return findMethod(value, QUERY_METHODS) !== undefined;\n}\n\nfunction looksLikeHub(value: unknown): boolean {\n  if (findMethod(value, [...HUB_CONNECTION_METHODS, ...HUB_SUBSCRIBE_METHODS]) !== undefined) {\n    return true;\n  }\n  if (!isRecord(value)) {\n    return false;\n  }\n  return ['states$', 'updates$', 'events$', 'orderStates$', 'stream$'].some(\n    (property) => isRecord(value[property]),\n  );\n}\n\nfunction defaultTopic(): string {\n  const configured = process.env.KAFKA_ORDER_EVENTS_TOPIC;\n  return configured && configured.trim().length > 0\n    ? configured.trim()\n    : 'orders.events';\n}\n\n@Controller('api/orders')\nexport class OrdersHttpController {\n  private readonly logger = new Logger(OrdersHttpController.name);\n  private readonly publisher?: OrderEventPublisher;\n  private readonly stateQuery?: OrderStateQuery;\n  private readonly streamHub?: OrderStateStreamHub;\n\n  constructor(\n    @Optional() publisher?: OrderEventPublisher,\n    @Optional()\n    @Inject(ORDER_STATE_QUERY)\n    second?: OrderStateQuery | OrderStateStreamHub,\n    @Optional() third?: OrderStateStreamHub | OrderStateQuery,\n  ) {\n    this.publisher = publisher;\n\n    const secondIsQuery = looksLikeQuery(second);\n    const secondIsHub = looksLikeHub(second);\n    const thirdIsQuery = looksLikeQuery(third);\n    const thirdIsHub = looksLikeHub(third);\n\n    if (secondIsHub && !secondIsQuery && thirdIsQuery) {\n      this.streamHub = second as OrderStateStreamHub;\n      this.stateQuery = third as OrderStateQuery;\n    } else if (secondIsQuery && !thirdIsQuery) {\n      this.stateQuery = second as OrderStateQuery;\n      this.streamHub = third as OrderStateStreamHub | undefined;\n    } else if (secondIsHub && !secondIsQuery) {\n      this.streamHub = second as OrderStateStreamHub;\n      this.stateQuery = third as OrderStateQuery | undefined;\n    } else {\n      this.stateQuery = second as OrderStateQuery | undefined;\n      this.streamHub = third as OrderStateStreamHub | undefined;\n    }\n\n    if (!this.streamHub && thirdIsHub) {\n      this.streamHub = third as OrderStateStreamHub;\n    }\n  }\n\n  @Post('events')\n  async publish(\n    @Req() request: Request,\n    @Res() response: Response,\n  ): Promise<void> {\n    const validation = validatePublishOrderEventRequest(this.extractBody(request));\n\n    if (!validation.valid) {\n      this.sendJson(response, 400, {\n        statusCode: 400,\n        error: 'Bad Request',\n        message: 'La solicitud de publicación no es válida.',\n        errors: validation.errors,\n      });\n      return;\n    }\n\n    const event = validation.event;\n    try {\n      const receipt = await this.publishEvent(event);\n      this.sendJson(response, 202, receipt);\n    } catch (error) {\n      if (\n        error instanceof PublishOrderEventValidationError ||\n        this.isInvalidEventError(error)\n      ) {\n        this.sendJson(response, 400, {\n          statusCode: 400,\n          error: 'Bad Request',\n          message: errorMessage(error),\n          eventId: event.eventId,\n          orderId: event.orderId,\n        });\n        return;\n      }\n\n      if (this.isInvalidTransitionError(error)) {\n        this.sendJson(response, 422, {\n          statusCode: 422,\n          error: 'Unprocessable Entity',\n          message: errorMessage(error),\n          eventId: event.eventId,\n          orderId: event.orderId,\n        });\n        return;\n      }\n\n      this.logger.error(\n        `No se pudo confirmar la publicación del evento ${event.eventId}: ${errorMessage(error)}`,\n      );\n      this.sendJson(response, 503, {\n        statusCode: 503,\n        error: 'Service Unavailable',\n        message:\n          'Kafka no está disponible para confirmar la publicación del evento. Inténtalo nuevamente.',\n        eventId: event.eventId,\n        orderId: event.orderId,\n      });\n    }\n  }\n\n  @Get('stream')\n  stream(@Req() request: Request, @Res() response: Response): void {\n    const res = response as unknown as HttpResponseLike;\n    this.writeSseHeaders(res);\n\n    let closed = false;\n    let ready = false;\n    const pending: OrderState[] = [];\n    let heartbeat: ReturnType<typeof setInterval> | undefined;\n    let unsubscribe: () => void = () => undefined;\n\n    const cleanup = (): void => {\n      if (closed) {\n        return;\n      }\n      closed = true;\n      if (heartbeat !== undefined) {\n        clearInterval(heartbeat);\n      }\n      unsubscribe();\n    };\n\n    const writeState = (state: OrderState): void => {\n      if (closed) {\n        return;\n      }\n      if (!ready) {\n        pending.push(state);\n        return;\n      }\n      this.writeSseEvent(res, state);\n    };\n\n    heartbeat = setInterval(() => {\n      if (!closed && typeof res.write === 'function') {\n        res.write(': heartbeat\\n\\n');\n      }\n    }, 15_000);\n    if (\n      typeof heartbeat === 'object' &&\n      heartbeat !== null &&\n      'unref' in heartbeat &&\n      typeof heartbeat.unref === 'function'\n    ) {\n      heartbeat.unref();\n    }\n\n    try {\n      unsubscribe = this.subscribeToUpdates(writeState, cleanup);\n    } catch (error) {\n      this.logger.error(\n        `No se pudo suscribir el canal SSE a las actualizaciones: ${errorMessage(error)}`,\n      );\n    }\n\n    const requestLike = request as unknown as {\n      on?(event: string, listener: () => void): unknown;\n    };\n    if (typeof requestLike?.on === 'function') {\n      requestLike.on('close', cleanup);\n    }\n    if (typeof res.on === 'function') {\n      res.on('close', cleanup);\n    }\n\n    void this.readSnapshot()\n      .then((snapshot) => {\n        if (closed) {\n          return;\n        }\n        for (const state of snapshot) {\n          this.writeSseEvent(res, state);\n        }\n        ready = true;\n        for (const state of pending.splice(0)) {\n          this.writeSseEvent(res, state);\n        }\n      })\n      .catch((error: unknown) => {\n        this.logger.error(\n          `No se pudo obtener la instantánea inicial de órdenes: ${errorMessage(error)}`,\n        );\n        if (!closed) {\n          ready = true;\n          for (const state of pending.splice(0)) {\n            this.writeSseEvent(res, state);\n          }\n        }\n      });\n  }\n\n  private extractBody(request: unknown): unknown {\n    if (isRecord(request) && 'body' in request) {\n      return request.body;\n    }\n    return request;\n  }\n\n  private async publishEvent(\n    event: OrderEvent,\n  ): Promise<EventPublicationReceipt> {\n    const publisher = this.publisher as unknown;\n    const method = findMethod(publisher, PUBLISHER_METHODS);\n    if (!method) {\n      throw new Error(\n        'El puerto OrderEventPublisher no expone una operación de publicación.',\n      );\n    }\n\n    const result = await method.call(publisher, event);\n    return this.normalizeReceipt(result, event);\n  }\n\n  private normalizeReceipt(\n    result: unknown,\n    event: OrderEvent,\n  ): EventPublicationReceipt {\n    const publishedAt = new Date().toISOString();\n    const topic = defaultTopic();\n\n    if (!isRecord(result)) {\n      return {\n        eventId: event.eventId,\n        orderId: event.orderId,\n        topic,\n        partition: 0,\n        offset: '0',\n        publishedAt,\n      };\n    }\n\n    return {\n      eventId:\n        typeof result.eventId === 'string' ? result.eventId : event.eventId,\n      orderId:\n        typeof result.orderId === 'string' ? result.orderId : event.orderId,\n      topic: typeof result.topic === 'string' ? result.topic : topic,\n      partition:\n        typeof result.partition === 'number' &&\n        Number.isInteger(result.partition) &&\n        result.partition >= 0\n          ? result.partition\n          : 0,\n      offset:\n        typeof result.offset === 'string' && result.offset.length > 0\n          ? result.offset\n          : '0',\n      publishedAt: isValidOrderEventTimestamp(result.publishedAt)\n        ? result.publishedAt\n        : publishedAt,\n    };\n  }\n\n  private isInvalidTransitionError(error: unknown): boolean {\n    if (error instanceof InvalidOrderEventError) {\n      return true;\n    }\n    if (!isRecord(error)) {\n      return false;\n    }\n    return (\n      error.name === 'InvalidOrderEventError' ||\n      error.name === 'InvalidOrderTransitionError' ||\n      error.code === 'INVALID_ORDER_TRANSITION'\n    );\n  }\n\n  private isInvalidEventError(error: unknown): boolean {\n    if (error instanceof PublishOrderEventValidationError) {\n      return true;\n    }\n    return isRecord(error) && error.name === 'PublishOrderEventValidationError';\n  }\n\n  private async readSnapshot(): Promise<OrderState[]> {\n    const query = this.stateQuery as unknown;\n    const method = findMethod(query, QUERY_METHODS);\n    if (method) {\n      return normalizeStateList(await method.call(query));\n    }\n\n    const hubMethod = findMethod(this.streamHub, [\n      'getSnapshot',\n      'snapshot',\n      'findAll',\n      'getAll',\n    ]);\n    if (hubMethod) {\n      return normalizeStateList(await hubMethod.call(this.streamHub));\n    }\n\n    return [];\n  }\n\n  private subscribeToUpdates(\n    onState: (state: OrderState) => void,\n    onClose: () => void,\n  ): () => void {\n    const hub = this.streamHub as unknown;\n    if (!hub) {\n      return () => undefined;\n    }\n\n    const connection = {\n      id: `sse-${Date.now()}-${Math.random().toString(36).slice(2)}`,\n      send: (state: OrderState) => onState(state),\n      write: (state: OrderState) => onState(state),\n      publish: (state: OrderState) => onState(state),\n      close: () => onClose(),\n      disconnect: () => onClose(),\n    } as unknown as SseConnection;\n\n    const register = findMethod(hub, HUB_CONNECTION_METHODS);\n    if (register) {\n      register.call(hub, connection);\n      return () => {\n        const remove = findMethod(hub, HUB_REMOVAL_METHODS);\n        if (remove) {\n          remove.call(hub, connection);\n        }\n      };\n    }\n\n    for (const property of [\n      'states$',\n      'updates$',\n      'events$',\n      'orderStates$',\n      'stream$',\n    ]) {\n      const stream = isRecord(hub) ? hub[property] : undefined;\n      const subscribe = findMethod(stream, ['subscribe']);\n      if (stream && subscribe) {\n        const subscription = subscribe.call(stream, onState);\n        return () => {\n          if (\n            isRecord(subscription) &&\n            typeof subscription.unsubscribe === 'function'\n          ) {\n            (subscription.unsubscribe as () => void).call(subscription);\n          }\n        };\n      }\n    }\n\n    const subscribe = findMethod(hub, HUB_SUBSCRIBE_METHODS);\n    if (!subscribe) {\n      return () => undefined;\n    }\n\n    const result = subscribe.call(hub, onState);\n    if (typeof result === 'function') {\n      return result as () => void;\n    }\n    if (isRecord(result) && typeof result.unsubscribe === 'function') {\n      return () => (result.unsubscribe as () => void).call(result);\n    }\n\n    return () => {\n      const unsubscribe = findMethod(hub, [\n        'unsubscribe',\n        'removeListener',\n        'off',\n      ]);\n      if (unsubscribe) {\n        unsubscribe.call(hub, onState);\n      }\n    };\n  }\n\n  private writeSseHeaders(response: HttpResponseLike): void {\n    if (typeof response.status === 'function') {\n      response.status(200);\n    } else {\n      response.statusCode = 200;\n    }\n\n    const headers: Record<string, string> = {\n      'Content-Type': 'text/event-stream',\n      'Cache-Control': 'no-cache, no-transform',\n      Connection: 'keep-alive',\n      'X-Accel-Buffering': 'no',\n    };\n\n    if (typeof response.set === 'function') {\n      response.set(headers);\n    } else if (typeof response.setHeader === 'function') {\n      for (const [name, value] of Object.entries(headers)) {\n        response.setHeader(name, value);\n      }\n    }\n\n    if (typeof response.flushHeaders === 'function') {\n      response.flushHeaders();\n    }\n  }\n\n  private writeSseEvent(response: HttpResponseLike, state: OrderState): void {\n    if (typeof response.write !== 'function') {\n      return;\n    }\n    response.write(`data: ${JSON.stringify(state)}\\n\\n`);\n  }\n\n  private sendJson(\n    response: Response,\n    statusCode: number,\n    payload: unknown,\n  ): void {\n    const res = response as unknown as HttpResponseLike;\n    if (typeof res.status === 'function') {\n      res.status(statusCode);\n    } else {\n      res.statusCode = statusCode;\n    }\n\n    if (typeof res.json === 'function') {\n      res.json(payload);\n      return;\n    }\n\n    const body = JSON.stringify(payload);\n    if (typeof res.setHeader === 'function') {\n      res.setHeader('Content-Type', 'application/json');\n    }\n    if (typeof res.send === 'function') {\n      res.send(body);\n      return;\n    }\n    if (typeof res.end === 'function') {\n      res.end(body);\n    }\n  }\n}\n<<<END FILE>>>

// === ARCHIVO: api/src/domain/models/batch-write-result.model.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import type { OrderEvent } from './order-event.model';
import type { OrderState } from './order-state.model';

/**
 * Resultado de aplicar una escritura o un lote de eventos sobre el estado de
 * las órdenes. El dominio sólo observa estados y eventos: no conoce Kafka ni
 * el mecanismo concreto de persistencia.
 */

export type OrderWriteEntryStatus =
  | 'APPLIED'
  | 'DUPLICATE_EVENT'
  | 'STALE_VERSION'
  | 'INVALID_TRANSITION'
  | 'INVALID_EVENT'
  | 'WRITE_FAILED';

export type BatchWriteEntryStatus = OrderWriteEntryStatus;

export interface OrderWriteEntryResult {
  readonly orderId: string;
  readonly eventId: string;
  readonly status: OrderWriteEntryStatus;
  readonly applied: boolean;
  readonly previousState: OrderState | null;
  readonly currentState: OrderState | null;
  readonly reason: string | null;
  readonly error: Error | null;
  readonly event?: OrderEvent;
}

export type BatchWriteEntryResult = OrderWriteEntryResult;

export interface CreateOrderWriteEntryInput {
  readonly orderId: string;
  readonly eventId: string;
  readonly status: OrderWriteEntryStatus;
  readonly previousState?: OrderState | null;
  readonly currentState?: OrderState | null;
  readonly reason?: string;
  readonly error?: unknown;
  readonly event?: OrderEvent;
}

export interface BatchWriteResult {
  readonly entries: readonly OrderWriteEntryResult[];
  readonly appliedEntries: readonly OrderWriteEntryResult[];
  readonly skippedEntries: readonly OrderWriteEntryResult[];
  readonly failedEntries: readonly OrderWriteEntryResult[];
  readonly appliedStates: readonly OrderState[];
  readonly orderIds: readonly string[];
  readonly appliedCount: number;
  readonly skippedCount: number;
  readonly failedCount: number;
  readonly hasChanges: boolean;
  readonly committed: boolean;
  readonly rolledBack: boolean;
  readonly success: boolean;
}

export type OrderBatchWriteResult = BatchWriteResult;

export interface BatchWriteResultOptions {
  readonly committed?: boolean;
  readonly rolledBack?: boolean;
}

export interface BatchWriteSummary {
  readonly total: number;
  readonly applied: number;
  readonly skipped: number;
  readonly failed: number;
  readonly orderIds: readonly string[];
  readonly hasChanges: boolean;
  readonly committed: boolean;
  readonly rolledBack: boolean;
  readonly success: boolean;
}

function normalizeError(error: unknown): Error | null {
  throw new Error('TODO(reto): normalizeError');
}

function isPresentState(state: OrderState | null): state is OrderState {
  throw new Error('TODO(reto): isPresentState');
}

export function isSkippedOrderWriteStatus(
  status: OrderWriteEntryStatus,
): boolean {
  throw new Error('TODO(reto): isSkippedOrderWriteStatus');
}

export function isFailedOrderWriteStatus(
  status: OrderWriteEntryStatus,
): boolean {
  throw new Error('TODO(reto): isFailedOrderWriteStatus');
}

export function createOrderWriteEntryResult(
  input: CreateOrderWriteEntryInput,
): OrderWriteEntryResult {
  throw new Error('TODO(reto): createOrderWriteEntryResult');
}

export function createBatchWriteResult(
  entries: readonly OrderWriteEntryResult[],
  options: BatchWriteResultOptions = {},
): BatchWriteResult {
  throw new Error('TODO(reto): createBatchWriteResult');
}

export function emptyBatchWriteResult(): BatchWriteResult {
  throw new Error('TODO(reto): emptyBatchWriteResult');
}

export function mergeBatchWriteResults(
  ...results: readonly BatchWriteResult[]
): BatchWriteResult {
  if (results.length === 0) {
    return emptyBatchWriteResult();
  }

  const rolledBack = results.some((result) => result.rolledBack);
  return createBatchWriteResult(
    results.flatMap((result) => result.entries),
    {
      committed: results.every((result) => result.committed),
      rolledBack,
    },
  );
}

export function summarizeBatchWriteResult(
  result: BatchWriteResult,
): BatchWriteSummary {
  throw new Error('TODO(reto): summarizeBatchWriteResult');
}

export function hasAppliedOrderWrites(result: BatchWriteResult): boolean {
  return !result.rolledBack && result.appliedCount > 0;
}

// === ARCHIVO: api/src/domain/models/order-domain.errors.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
/**
 * Errores de dominio de la proyección de órdenes.
 *
 * Los adaptadores traducen estos códigos a respuestas HTTP o a decisiones de
 * reintento; el dominio nunca depende de Express, NestJS ni del cliente Kafka.
 */

export type OrderDomainErrorCode =
  | 'ORDER_UNKNOWN'
  | 'ORDER_EVENT_INVALID'
  | 'ORDER_VALIDATION_FAILED'
  | 'ORDER_VERSION_CONFLICT'
  | 'ORDER_STATE_TRANSITION_INVALID'
  | 'ORDER_NOT_FOUND'
  | 'ORDER_STATE_WRITE_FAILED'
  | 'ORDER_EVENT_PUBLICATION_FAILED'
  | 'ORDER_EVENT_PUBLICATION_UNAVAILABLE';

export interface OrderDomainErrorOptions {
  readonly orderId?: string;
  readonly eventId?: string;
  readonly details?: Readonly<Record<string, unknown>>;
  readonly cause?: unknown;
  readonly retriable?: boolean;
}

export class OrderDomainError extends Error {
  readonly code: OrderDomainErrorCode;
  readonly orderId?: string;
  readonly eventId?: string;
  readonly details: Readonly<Record<string, unknown>>;
  readonly retriable: boolean;

  constructor(
    code: OrderDomainErrorCode,
    message: string,
    options: OrderDomainErrorOptions = {},
  ) {
    super(message);
    this.name = 'OrderDomainError';
    this.code = code;
    this.orderId = options.orderId;
    this.eventId = options.eventId;
    this.details = Object.freeze({ ...(options.details ?? {}) });
    this.retriable = options.retriable ?? false;

    if (options.cause !== undefined) {
      this.cause = options.cause;
    }

    Object.setPrototypeOf(this, new.target.prototype);
  }

  toJSON(): Record<string, unknown> {
    throw new Error('TODO(reto): toJSON');
  }
}

export interface OrderValidationErrorOptions extends OrderDomainErrorOptions {
  readonly issues?: readonly string[];
}

export class OrderValidationError extends OrderDomainError {
  readonly issues: readonly string[];

  constructor(
    message: string,
    options: OrderValidationErrorOptions = {},
  ) {
    super('ORDER_VALIDATION_FAILED', message, options);
    this.name = 'OrderValidationError';
    this.issues = Object.freeze([...(options.issues ?? [])]);
  }
}

export class InvalidOrderEventError extends OrderDomainError {
  readonly issues: readonly string[];

  constructor(
    message: string,
    options: OrderValidationErrorOptions = {},
  ) {
    super('ORDER_EVENT_INVALID', message, options);
    this.name = 'InvalidOrderEventError';
    this.issues = Object.freeze([...(options.issues ?? [])]);
  }
}

export class OrderVersionConflictError extends OrderDomainError {
  readonly currentVersion: number;
  readonly incomingVersion: number;

  constructor(
    orderId: string,
    currentVersion: number,
    incomingVersion: number,
    eventId?: string,
  ) {
    super(
      'ORDER_VERSION_CONFLICT',\n      `Conflicto de versión para la orden ${orderId}: versión actual ${currentVersion}, versión recibida ${incomingVersion}.`,\n      {\n        orderId,\n        ...(eventId !== undefined ? { eventId } : {}),\n        details: { currentVersion, incomingVersion },\n      },\n    );\n    this.name = 'OrderVersionConflictError';\n    this.currentVersion = currentVersion;\n    this.incomingVersion = incomingVersion;\n  }\n}\n\nexport class OrderStateTransitionError extends OrderDomainError {\n  readonly fromStatus: string;\n  readonly toStatus: string;\n\n  constructor(\n    orderId: string,\n    fromStatus: string,\n    toStatus: string,\n    eventId?: string,\n  ) {\n    super(\n      'ORDER_STATE_TRANSITION_INVALID',\n      `Transición inválida para la orden ${orderId}: ${fromStatus} → ${toStatus}.`,\n      {\n        orderId,\n        ...(eventId !== undefined ? { eventId } : {}),\n        details: { fromStatus, toStatus },\n      },\n    );\n    this.name = 'OrderStateTransitionError';\n    this.fromStatus = fromStatus;\n    this.toStatus = toStatus;\n  }\n}\n\nexport class OrderNotFoundError extends OrderDomainError {\n  constructor(orderId: string) {\n    super(\n      'ORDER_NOT_FOUND',\n      `No existe un estado proyectado para la orden ${orderId}.`,\n      { orderId },\n    );\n    this.name = 'OrderNotFoundError';\n  }\n}\n\nexport class OrderStateWriteError extends OrderDomainError {\n  constructor(message: string, options: OrderDomainErrorOptions = {}) {\n    super('ORDER_STATE_WRITE_FAILED', message, {\n      ...options,\n      retriable: options.retriable ?? true,\n    });\n    this.name = 'OrderStateWriteError';\n  }\n}\n\nexport interface OrderEventPublicationErrorOptions\n  extends OrderDomainErrorOptions {\n  readonly topic?: string;\n}\n\nexport class OrderEventPublicationError extends OrderDomainError {\n  readonly topic?: string;\n\n  constructor(\n    message: string,\n    options: OrderEventPublicationErrorOptions = {},\n    code: OrderDomainErrorCode = 'ORDER_EVENT_PUBLICATION_FAILED',\n  ) {\n    super(code, message, {\n      ...options,\n      retriable: options.retriable ?? true,\n    });\n    this.name = 'OrderEventPublicationError';\n    this.topic = options.topic;\n  }\n}\n\nexport class OrderPublicationUnavailableError extends OrderEventPublicationError {\n  constructor(\n    message = 'El broker de eventos no está disponible para confirmar la publicación.',\n    options: OrderEventPublicationErrorOptions = {},\n  ) {\n    super(\n      message,\n      { ...options, retriable: true },\n      'ORDER_EVENT_PUBLICATION_UNAVAILABLE',\n    );\n    this.name = 'OrderPublicationUnavailableError';\n  }\n}\n\nexport function isOrderDomainError(error: unknown): error is OrderDomainError {
        throw new Error('TODO(reto): isOrderDomainError');
      }\n\nexport function isRetriableOrderError(error: unknown): boolean {
        throw new Error('TODO(reto): isRetriableOrderError');
      }\n\nexport function toOrderDomainError(\n  error: unknown,\n  fallbackMessage = 'Error de dominio no identificado.',\n): OrderDomainError {
        throw new Error('TODO(reto): toOrderDomainError');
      }\n\nexport {\n  InvalidOrderEventError as OrderEventInvalidError,\n  InvalidOrderEventError as OrderEventValidationError,\n  OrderVersionConflictError as StaleOrderVersionError,\n  OrderVersionConflictError as OrderStateVersionConflictError,\n  OrderStateTransitionError as InvalidOrderStateTransitionError,\n  OrderStateTransitionError as OrderTransitionError,\n  OrderEventPublicationError as OrderPublicationError,\n};

// === ARCHIVO: api/src/adapters/inbound/http/sse-connection.model.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { randomUUID } from 'node:crypto';

import type { OrderState } from '../../../domain/models/order-state.model';

/**
 * Modelos del canal SSE de estados de órdenes.
 *
 * El adaptador mantiene una conexión HTTP abierta por cliente y escribe
 * mensajes con el formato text/event-stream. La proyección sólo entrega
 * estados inmutables y nunca conoce detalles del transporte.
 */

export const SSE_CONTENT_TYPE = 'text/event-stream; charset=utf-8';
export const SSE_CACHE_CONTROL = 'no-cache, no-transform';
export const SSE_CONNECTION_HEADER = 'keep-alive';
export const SSE_ACCEL_BUFFERING_HEADER = 'no';
export const SSE_DEFAULT_RETRY_MS = 3000;
export const SSE_DEFAULT_HEARTBEAT_INTERVAL_MS = 15000;
export const SSE_HEARTBEAT_COMMENT = ': heartbeat';
export const SSE_ORDER_STATE_EVENT = 'order-state';
export const SSE_SNAPSHOT_EVENT = 'snapshot';

export type SseHeaders = Record<string, string>;

export const SSE_DEFAULT_HEADERS: Readonly<SseHeaders> = Object.freeze({
  'Content-Type': SSE_CONTENT_TYPE,
  'Cache-Control': SSE_CACHE_CONTROL,
  Connection: SSE_CONNECTION_HEADER,
  'X-Accel-Buffering': SSE_ACCEL_BUFFERING_HEADER,
});

export interface SseMessage<T = unknown> {
  readonly data: T;
  readonly id?: string;
  readonly event?: string;
  readonly type?: string;
  readonly retry?: number;
}

export type ServerSentEvent<T = unknown> = SseMessage<T>;

export interface OrderStateStreamMessage {
  readonly id: string;
  readonly event: string;
  readonly data: OrderState;
  readonly retry: number;
}

export type SseOrderStateMessage = OrderStateStreamMessage;

export interface OrderStateSnapshot {
  readonly states: readonly OrderState[];
  readonly generatedAt: string;
}

export interface SseConnectionRequest {
  readonly headers: Readonly<Record<string, string | string[] | undefined>>;
  readonly query?: Readonly<Record<string, unknown>>;
  readonly remoteAddress?: string;
  readonly lastEventId?: string;
}

export interface OrderStateStreamFilter {
  readonly orderId?: string;
  readonly statuses?: readonly OrderState['status'][];
  readonly sinceVersion?: number;
}

export type SseOrderStateFilter = OrderStateStreamFilter;

export interface SseResponseLike {
  setHeader(name: string, value: string): unknown;
  write(chunk: string): boolean;
  end(): unknown;
  flushHeaders?(): void;
  on?(event: 'close', listener: () => void): unknown;
  once?(event: 'close', listener: () => void): unknown;
  off?(event: 'close', listener: () => void): unknown;
  removeListener?(
    event: string,
    listener: (...args: unknown[]) => void,
  ): unknown;
  writableEnded?: boolean;
  destroyed?: boolean;
}

export interface SseConnection {
  readonly id: string;
  readonly response: SseResponseLike;
  readonly request: SseConnectionRequest;
  readonly filter: OrderStateStreamFilter;
  readonly connectedAt: string;
  readonly retryMs: number;
  readonly heartbeatIntervalMs: number;
  readonly orderId?: string;
  lastActivityAt: string;
  closed: boolean;
  heartbeatTimer?: ReturnType<typeof setInterval>;
  send?: (message: SseMessage) => boolean;
  close?: () => void;
}

export type SseClient = SseConnection;
export type SseConnectionModel = SseConnection;

export interface CreateSseConnectionInput {
  readonly id?: string;
  readonly response: SseResponseLike;
  readonly request?: SseConnectionRequest;
  readonly filter?: OrderStateStreamFilter;
  readonly retryMs?: number;
  readonly heartbeatIntervalMs?: number;
  readonly now?: Date;
}

export type SseConnectionOptions = CreateSseConnectionInput;

export interface SseMessageEvent<T = unknown> {
  readonly data: T;
  readonly id?: string;
  readonly type?: string;
  readonly retry?: number;
}

function sanitizeSseField(value: string): string {
  throw new Error('TODO(reto): sanitizeSseField');
}

function isSseResponseClosed(response: SseResponseLike): boolean {
  throw new Error('TODO(reto): isSseResponseClosed');
}

export function createSseConnectionId(): string {
  return `sse-${randomUUID()}`;
}

export function createSseHeaders(
  overrides: Readonly<Record<string, string>> = {},
): SseHeaders {
  return {
    ...SSE_DEFAULT_HEADERS,
    ...overrides,
  };
}

export function createSseConnection(
  input: CreateSseConnectionInput,
): SseConnection {
  throw new Error('TODO(reto): createSseConnection');
}

export function serializeSseMessage<T>(message: SseMessage<T>): string {
  throw new Error('TODO(reto): serializeSseMessage');
}

export function formatSseComment(comment: string): string {
  throw new Error('TODO(reto): formatSseComment');
}

export function createHeartbeatSseComment(): string {
  return formatSseComment(SSE_HEARTBEAT_COMMENT);
}

export function createOrderStateSseMessage(
  state: OrderState,
  eventId?: string,
): OrderStateStreamMessage {
  throw new Error('TODO(reto): createOrderStateSseMessage');
}

export function toSseMessageEvent(
  state: OrderState,
  eventId?: string,
): SseMessageEvent<OrderState> {
  throw new Error('TODO(reto): toSseMessageEvent');
}

export function createOrderStateSnapshot(
  states: readonly OrderState[],
  now: Date = new Date(),
): OrderStateSnapshot {
  return Object.freeze({
    states: Object.freeze(states.map((state) => ({ ...state }))),
    generatedAt: now.toISOString(),
  });
}

export function writeSseMessage<T>(
  response: SseResponseLike,
  message: SseMessage<T>,
): boolean {
  throw new Error('TODO(reto): writeSseMessage');
}

export function writeSseHeartbeat(response: SseResponseLike): boolean {
  if (isSseResponseClosed(response)) {
    return false;
  }

  return response.write(createHeartbeatSseComment());
}

export function isSseConnectionOpen(connection: SseConnection): boolean {
  return !connection.closed && !isSseResponseClosed(connection.response);
}

export function touchSseConnection(
  connection: SseConnection,
  now: Date = new Date(),
): void {
  connection.lastActivityAt = now.toISOString();
}

export function writeOrderStateToSseConnection(
  connection: SseConnection,
  state: OrderState,
  eventId?: string,
): boolean {
  throw new Error('TODO(reto): writeOrderStateToSseConnection');
}

export function closeSseConnection(connection: SseConnection): void {
  throw new Error('TODO(reto): closeSseConnection');
}

export function matchesOrderStateFilter(
  state: OrderState,
  filter: OrderStateStreamFilter = {},
): boolean {
  throw new Error('TODO(reto): matchesOrderStateFilter');
}

export function resolveLastEventId(
  headers: Readonly<Record<string, string | string[] | undefined>> = {},
  query: Readonly<Record<string, unknown>> = {},
): string | undefined {
  throw new Error('TODO(reto): resolveLastEventId');
}

// === ARCHIVO: api/src/domain/ports/order-event-intake.port.ts ===
import type { EventPublicationReceipt } from '../models/event-publication-receipt.model';
import type { PublishOrderEventRequest } from '../models/publish-order-event-request.model';

/**
 * Puerto de entrada que recibe las solicitudes de publicación de eventos de pedido.
 *
 * Los adaptadores de entrada (controlador HTTP, consumidor del bus) entregan aquí
 * la solicitud ya deserializada y obtienen el acuse de publicación confirmado.
 * La implementación valida la entrada, coordina la publicación y dispara la
 * proyección del estado; el adaptador sólo traduce el resultado a su protocolo.
 */
export interface OrderEventIntake {
  /**
   * Recibe un evento de pedido, lo publica y devuelve el acuse del broker.
   * Rechaza la operación cuando la solicitud es inválida o el bus no confirma.
   */
  publish(
    request: PublishOrderEventRequest,
  ): Promise<EventPublicationReceipt>;
}

/** Alias semántico para los adaptadores que nombran el puerto por su rol. */
export type OrderEventIntakePort = OrderEventIntake;

/** Token de inyección para enlazar el puerto con su implementación concreta. */
export const ORDER_EVENT_INTAKE = 'ORDER_EVENT_INTAKE';
export const ORDER_EVENT_INTAKE_PORT = ORDER_EVENT_INTAKE;

// === ARCHIVO: api/src/domain/ports/order-event-publisher.port.ts ===
import type { EventPublicationReceipt } from '../models/event-publication-receipt.model';
import type { OrderEvent } from '../models/order-event.model';

/**
 * Puerto de salida que publica eventos de pedido en el bus del sistema.
 *
 * La implementación debe confirmar la publicación con los metadatos del broker
 * (topic, partición, offset y marca temporal) y rechazar la operación cuando el
 * evento no pueda confirmarse, para que el llamador decida si reintenta.
 */
export interface OrderEventPublisher {
  /**
   * Publica un evento usando el identificador de la orden como clave de partición
   * y devuelve el acuse confirmado por el broker.
   */
  publish(event: OrderEvent): Promise<EventPublicationReceipt>;
}

/** Alias semántico para los adaptadores que nombran el puerto por su rol. */
export type OrderEventPublisherPort = OrderEventPublisher;

/** Resultado de una publicación confirmada por el adaptador de mensajería. */
export type OrderEventPublicationResult = EventPublicationReceipt;

/** Token de inyección para enlazar el puerto con su adaptador de mensajería. */
export const ORDER_EVENT_PUBLISHER = 'ORDER_EVENT_PUBLISHER';
export const ORDER_EVENT_PUBLISHER_PORT = ORDER_EVENT_PUBLISHER;

// === ARCHIVO: api/src/domain/ports/order-state-store.port.ts ===
import type { BatchWriteResult } from '../models/batch-write-result.model';
import type { OrderState } from '../models/order-state.model';

/**
 * Puerto de salida que define la persistencia del estado proyectado de las órdenes.
 *
 * El dominio sólo conoce esta abstracción: la implementación concreta puede ser
 * un almacén en memoria, una base de datos o un adaptador de pruebas. Todas las
 * operaciones trabajan con copias para que el llamador nunca comparta referencias
 * mutables con el almacenamiento.
 */
export interface OrderStateStore {
  /**
   * Devuelve la última versión conocida de la orden o `undefined` si todavía no
   * existe una proyección para ese identificador.
   */
  findByOrderId(orderId: string): Promise<OrderState | undefined>;

  /**
   * Persiste el estado completo de una orden. La operación reemplaza la versión
   * previa de forma atómica y falla sin efectos parciales cuando el estado no es válido.
   */
  save(state: OrderState): Promise<void>;

  /**
   * Aplica un lote de estados como una sola unidad transaccional. Si una entrada
   * es inválida o una escritura falla, se restauran los valores previos del lote
   * y el resultado describe qué ocurrió.
   */
  saveBatch(states: OrderState[]): Promise<BatchWriteResult>;
}

/** Alias semántico para los adaptadores que nombran el puerto por su rol. */
export type OrderStateStorePort = OrderStateStore;

/** Token de inyección para enlazar el puerto con su adaptador de persistencia. */
export const ORDER_STATE_STORE = 'ORDER_STATE_STORE';
export const ORDER_STATE_STORE_PORT = ORDER_STATE_STORE;

// === ARCHIVO: api/src/domain/ports/order-state-observer.port.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import type { OrderState } from '../models/order-state.model';

export const ORDER_STATE_OBSERVER_PORT = 'ORDER_STATE_OBSERVER_PORT' as const;
export const ORDER_STATE_OBSERVER = ORDER_STATE_OBSERVER_PORT;
export const ORDER_STATE_OBSERVER_TOKEN = ORDER_STATE_OBSERVER_PORT;

export type OrderStateObserverResult = void | Promise<void>;

/**
 * Puerto de salida que recibe un estado después de haber sido confirmado
 * por la proyección. Sus adaptadores deciden cómo difundirlo sin que el
 * dominio conozca el mecanismo de transporte utilizado.
 */
export interface OrderStateObserverPort {
  notify(state: OrderState): OrderStateObserverResult;
}

export type OrderStateObserver = OrderStateObserverPort;
export type OrderStateObserverContract = OrderStateObserverPort;
export type OrderStateNotifier = OrderStateObserverPort;

export function isOrderStateObserverPort(
  candidate: unknown,
): candidate is OrderStateObserverPort {
  throw new Error('TODO(reto): isOrderStateObserverPort');
}

// === ARCHIVO: api/src/domain/ports/order-state-query.port.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import type { OrderState } from '../models/order-state.model';

export const ORDER_STATE_QUERY_PORT = 'ORDER_STATE_QUERY_PORT' as const;
export const ORDER_STATE_QUERY = ORDER_STATE_QUERY_PORT;
export const ORDER_STATE_QUERY_TOKEN = ORDER_STATE_QUERY_PORT;

export type OrderStateQueryResult<T> = T | Promise<T>;
export type OrderStateSnapshot = OrderState[];

/**
 * Puerto de lectura del modelo de estados vigente. Permite obtener la
 * instantánea completa para nuevas suscripciones o consultar un pedido
 * puntual sin exponer detalles del almacenamiento al resto del dominio.
 */
export interface OrderStateQueryPort {
  findAll(): OrderStateQueryResult<OrderStateSnapshot>;
  findByOrderId(
    orderId: string,
  ): OrderStateQueryResult<OrderState | null | undefined>;
}

export type OrderStateQuery = OrderStateQueryPort;
export type OrderStateQueryContract = OrderStateQueryPort;
export type OrderStateReader = OrderStateQueryPort;

export function isOrderStateQueryPort(
  candidate: unknown,
): candidate is OrderStateQueryPort {
  throw new Error('TODO(reto): isOrderStateQueryPort');
}

// === ARCHIVO: api/src/adapters/outbound/realtime/order-state-stream.hub.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { randomUUID } from 'node:crypto';
import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import type { OrderState } from '../../../domain/models/order-state.model';
import type { OrderStateObserver } from '../../../domain/ports/order-state-observer.port';

/**
 * Conexión SSE tal como la escribe el hub: cualquier objeto con un método
 * `write` (la respuesta HTTP de Express, un stream o un doble de prueba).
 * Se define aquí para no depender de nombres que el módulo proveedor no exporta.
 */
export type SseConnection = object;

export type OrderStateStreamHubObserver = OrderStateObserver;

type UnknownRecord = Record<string, unknown>;
type UnknownFunction = (...args: unknown[]) => unknown;

const HEARTBEAT_INTERVAL_MS = 15_000;
const SSE_HEADERS: ReadonlyArray<readonly [string, string]> = [
  ['Content-Type', 'text/event-stream'],
  ['Cache-Control', 'no-cache'],
  ['Connection', 'keep-alive'],
  ['X-Accel-Buffering', 'no'],
];

function asRecord(value: unknown): UnknownRecord | undefined {
  throw new Error('TODO(reto): asRecord');
}

function asFunction(value: unknown): UnknownFunction | undefined {
  throw new Error('TODO(reto): asFunction');
}

function isConnectionLike(value: unknown): value is SseConnection {
  throw new Error('TODO(reto): isConnectionLike');
}

function errorMessage(error: unknown): string {
  throw new Error('TODO(reto): errorMessage');
}

/**
 * Mantiene las conexiones SSE activas y actúa como observador de los estados
 * proyectados. Cada conexión recibe primero la instantánea vigente y después
 * cada cambio como un mensaje `data:` con un OrderState en JSON.
 */
@Injectable()
export class OrderStateStreamHub implements OnModuleDestroy, OrderStateStreamHubObserver {
  private readonly logger = new Logger(OrderStateStreamHub.name);
  private readonly clients = new Map<string, SseConnection>();
  private readonly latestStates = new Map<string, OrderState>();
  private readonly connectionIds = new WeakMap<object, string>();
  private readonly boundTargets = new WeakSet<object>();
  private heartbeatTimer?: NodeJS.Timeout;

  get activeConnections(): number {
    return this.clients.size;
  }

  get connectionCount(): number {
    return this.clients.size;
  }

  get connections(): ReadonlyMap<string, SseConnection> {
    return this.clients;
  }

  /** Registra una conexión, le envía la instantánea y devuelve su identificador. */
  register(connection: unknown, snapshot?: unknown): string {
    throw new Error('TODO(reto): register');
  }

  addConnection(connection: unknown, snapshot?: unknown): string {
    return this.register(connection, snapshot);
  }

  registerConnection(connection: unknown, snapshot?: unknown): string {
    return this.register(connection, snapshot);
  }

  subscribe(connection: unknown, snapshot?: unknown): string {
    return this.register(connection, snapshot);
  }

  /** Quita una conexión por identificador o por referencia y la cierra. */
  unregister(connectionOrId: unknown): boolean {
    throw new Error('TODO(reto): unregister');
  }

  removeConnection(connectionOrId: unknown): boolean {
    return this.unregister(connectionOrId);
  }

  unsubscribe(connectionOrId: unknown): boolean {
    return this.unregister(connectionOrId);
  }

  /** Difunde un estado a todas las conexiones activas. Devuelve la cantidad entregada. */
  broadcast(state: OrderState): number {
    throw new Error('TODO(reto): broadcast');
  }

  publish(state: OrderState): number {
    throw new Error('TODO(reto): publish');
  }

  emitState(state: OrderState): number {
    throw new Error('TODO(reto): emitState');
  }

  /** Envía la instantánea vigente (o la indicada) a una conexión concreta. */
  sendSnapshot(connection: unknown, states?: unknown): number {
    throw new Error('TODO(reto): sendSnapshot');
  }

  getSnapshot(orderId?: string): OrderState[] {
    throw new Error('TODO(reto): getSnapshot');
  }

  getCurrentStates(): OrderState[] {
    return this.getSnapshot();
  }

  getLatestState(orderId: string): OrderState | undefined {
    throw new Error('TODO(reto): getLatestState');
  }

  getConnection(connectionId: string): SseConnection | undefined {
    return this.clients.get(connectionId);
  }

  hasConnection(connectionId: string): boolean {
    return this.clients.has(connectionId);
  }

  getActiveConnections(): number {
    return this.clients.size;
  }

  getConnectionCount(): number {
    return this.clients.size;
  }

  /** Implementa el puerto OrderStateObserver: el proyector notifica aquí cada cambio. */
  notify(state: OrderState): void {
    this.broadcast(state);
  }

  notifyOrderStateChanged(state: OrderState): void {
    this.broadcast(state);
  }

  onOrderStateChanged(state: OrderState): void {
    this.broadcast(state);
  }

  onStateChanged(state: OrderState): void {
    this.broadcast(state);
  }

  onModuleDestroy(): void {
    this.stopHeartbeat();
    for (const connection of this.clients.values()) {
      this.closeConnection(connection);
    }
    this.clients.clear();
  }

  private normalizeStates(value: unknown): OrderState[] {
    throw new Error('TODO(reto): normalizeStates');
  }

  private resolveConnectionId(connection: SseConnection): string {
    const existing = this.connectionIds.get(connection);
    if (existing !== undefined) {
      return existing;
    }
    const id = randomUUID();
    this.connectionIds.set(connection, id);
    return id;
  }

  private deliverState(connection: unknown, state: OrderState): boolean {
    throw new Error('TODO(reto): deliverState');
  }

  private prepareResponse(connection: unknown): void {
    throw new Error('TODO(reto): prepareResponse');
  }

  private bindDisconnect(connection: SseConnection, id: string): void {
    throw new Error('TODO(reto): bindDisconnect');
  }

  private findWritable(value: unknown, depth = 0): UnknownRecord | undefined {
    throw new Error('TODO(reto): findWritable');
  }

  private flush(target: UnknownRecord): void {
    throw new Error('TODO(reto): flush');
  }

  private serialize(state: OrderState): string {
    return `data: ${JSON.stringify(state)}\n\n`;
  }

  private isClosed(connection: unknown): boolean {
    throw new Error('TODO(reto): isClosed');
  }

  private closeConnection(connection: unknown): void {
    throw new Error('TODO(reto): closeConnection');
  }

  private ensureHeartbeat(): void {
    throw new Error('TODO(reto): ensureHeartbeat');
  }

  private writeHeartbeat(connection: unknown): boolean {
    throw new Error('TODO(reto): writeHeartbeat');
  }

  private stopHeartbeatWhenIdle(): void {
    if (this.clients.size === 0) {
      this.stopHeartbeat();
    }
  }

  private stopHeartbeat(): void {
    if (this.heartbeatTimer !== undefined) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = undefined;
    }
  }
}

export default OrderStateStreamHub;

// === ARCHIVO: api/src/domain/services/order-state-projector.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { Injectable } from '@nestjs/common';
import type { BatchWriteResult } from '../models/batch-write-result.model';
import type { EventPublicationReceipt } from '../models/event-publication-receipt.model';
import type { OrderEvent } from '../models/order-event.model';
import type { OrderEventIntake } from '../ports/order-event-intake.port';
import type { OrderEventPublisher } from '../ports/order-event-publisher.port';
import type { OrderStateObserver } from '../ports/order-state-observer.port';
import type { OrderStateStore } from '../ports/order-state-store.port';

/**
 * Coordina el flujo de eventos sin conocer Kafka ni HTTP.
 *
 * La clase se ofrece como implementación del puerto OrderEventIntake: los
 * adaptadores de entrada delegan aquí tanto la publicación como la proyección
 * de los eventos ya decodificados.
 */
@Injectable()
export class OrderStateProjector implements OrderEventIntake {
  constructor(
    private readonly eventPublisher: OrderEventPublisher,
    private readonly orderStateStore: OrderStateStore,
    private readonly orderStateObserver: OrderStateObserver,
  ) {}

  /**
   * Valida un evento recibido por HTTP y solicita su publicación en el broker.
   * Debe devolver la confirmación real obtenida del publicador.
   */
  async publish(event: OrderEvent): Promise<EventPublicationReceipt> {
    throw new Error('TODO(reto): publish');
  }

  /**
   * Proyecta un evento consumido respetando idempotencia, versión y transición.
   * La notificación solo corresponde cuando la proyección fue aplicada.
   */
  async handle(event: OrderEvent): Promise<BatchWriteResult> {
    // TODO(reto): validar el evento, consultar la proyección vigente,
    // descartar duplicados o versiones obsoletas, aplicar la transición,
    // persistir el resultado y notificar el nuevo estado cuando corresponda.
    throw new Error('TODO(reto): implementar la proyección de eventos.');
  }

  /**
   * Alias de entrada para adaptadores que expresan la operación como ingesta.
   * Conserva una única ruta de ejecución hacia la proyección principal.
   */
  async ingest(event: OrderEvent): Promise<BatchWriteResult> {
    throw new Error('TODO(reto): ingest');
  }
}

// === ARCHIVO: api/src/adapters/inbound/http/orders-http.controller.ts ===
import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  Optional,
  Post,
  Req,
  Res,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import type { EventPublicationReceipt } from '../../../domain/models/event-publication-receipt.model';
import type { PublishOrderEventRequest } from '../../../domain/models/publish-order-event-request.model';
import {
  ORDER_EVENT_INTAKE,
  type OrderEventIntake,
} from '../../../domain/ports/order-event-intake.port';
import {
  ORDER_STATE_QUERY,
  type OrderStateQuery,
} from '../../../domain/ports/order-state-query.port';
import { OrderStateStreamHub } from '../../outbound/realtime/order-state-stream.hub';

/**
 * Adaptador HTTP de entrada para los endpoints de órdenes.
 *
 * La traducción entre HTTP, SSE y el dominio pertenece a esta capa; las reglas
 * de publicación, proyección y consulta permanecen detrás de los puertos.
 */
@Controller('api/orders')
export class OrdersHttpController {
  constructor(
    @Optional()
    @Inject(ORDER_EVENT_INTAKE)
    private readonly orderEventIntake: OrderEventIntake,
    @Optional()
    @Inject(ORDER_STATE_QUERY)
    private readonly orderStateQuery: OrderStateQuery,
    @Optional()
    private readonly orderStateStreamHub: OrderStateStreamHub,
  ) {}

  /**
   * Recibe una solicitud de publicación y devuelve la confirmación del broker.
   * Respuesta exitosa: HTTP 202 con un EventPublicationReceipt.
   */
  @Post('events')
  @HttpCode(HttpStatus.ACCEPTED)
  async publishOrderEvent(
    @Body() body: PublishOrderEventRequest,
  ): Promise<EventPublicationReceipt> {
    // TODO(reto): validar el cuerpo con el contrato del dominio, traducir los
    // errores de entrada a HTTP 400, delegar la publicación en el puerto de
    // entrada y mapear conflictos de transición a 422 y caídas del broker a 503.
    throw new Error('TODO(reto): implementar el endpoint de publicación.');
  }

  /**
   * Abre una conexión SSE, entrega primero la instantánea vigente y mantiene
   * la suscripción activa para los cambios posteriores.
   */
  @Get('stream')
  streamOrderStates(
    @Req() request: Request,
    @Res() response: Response,
  ): void {
    // TODO(reto): configurar la respuesta como text/event-stream, desactivar
    // el buffering del proxy, consultar la instantánea mediante el puerto de
    // consulta, registrar la conexión en el hub y liberar la suscripción
    // cuando el cliente cierre la petición.
    throw new Error('TODO(reto): implementar el stream SSE de órdenes.');
  }
}

// === ARCHIVO: api/src/adapters/outbound/state/in-memory-order-state.store.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { Injectable } from '@nestjs/common';
import type { BatchWriteResult } from '../../../domain/models/batch-write-result.model';
import type { OrderState } from '../../../domain/models/order-state.model';
import type { OrderStateQuery } from '../../../domain/ports/order-state-query.port';
import type { OrderStateStore } from '../../../domain/ports/order-state-store.port';

/**
 * Adaptador de salida para la proyección en memoria.
 *
 * El mapa y el registro de eventos son detalles internos de infraestructura:
 * los consumidores del puerto solo reciben copias del estado y resultados de
 * escritura, nunca referencias mutables del almacenamiento.
 */
@Injectable()
export class InMemoryOrderStateStore
  implements OrderStateStore, OrderStateQuery
{
  private readonly statesByOrderId = new Map<string, OrderState>();

  private readonly processedEventIds = new Set<string>();

  /**
   * Recupera la proyección vigente de una orden, si existe.
   */
  async findByOrderId(orderId: string): Promise<OrderState | undefined> {
    // TODO(reto): consultar el mapa y devolver una copia inmutable para evitar
    // que el llamador modifique el estado almacenado por referencia.
    throw new Error('TODO(reto): implementar la consulta por identificador.');
  }

  /**
   * Entrega la instantánea completa usada para inicializar una conexión SSE.
   */
  async findAll(): Promise<OrderState[]> {
    // TODO(reto): construir una instantánea consistente con copias de cada
    // estado, sin exponer la colección interna ni sus referencias.
    throw new Error('TODO(reto): implementar la instantánea de órdenes.');
  }

  /**
   * Alias de consulta para los adaptadores que nombran la operación getState.
   */
  async getOrderState(orderId: string): Promise<OrderState | undefined> {
    throw new Error('TODO(reto): getOrderState');
  }

  /**
   * Persiste una proyección individual respetando las reglas del agregado.
   */
  async save(state: OrderState): Promise<void> {
    // TODO(reto): validar la versión entrante, conservar el estado previo ante
    // un conflicto y almacenar una copia del nuevo valor cuando sea aplicable.
    throw new Error('TODO(reto): implementar la escritura de estado.');
  }

  /**
   * Aplica un lote de proyecciones de forma atómica desde la perspectiva del
   * llamador: una entrada inválida o un fallo no debe dejar escrituras parciales.
   */
  async saveBatch(states: readonly OrderState[]): Promise<BatchWriteResult> {
    // TODO(reto): validar el lote completo, preparar las copias resultantes,
    // confirmar la operación atómica y devolver el detalle de la escritura.
    throw new Error('TODO(reto): implementar la escritura por lotes.');
  }

  /**
   * Indica si un evento ya fue incorporado a la proyección.
   */
  async hasProcessedEvent(eventId: string): Promise<boolean> {
    // TODO(reto): consultar el registro de identificadores procesados sin
    // confundir la idempotencia por evento con el control de versión.
    throw new Error('TODO(reto): implementar la consulta de idempotencia.');
  }

  /**
   * Registra un evento como procesado después de confirmar su proyección.
   */
  async markEventProcessed(eventId: string): Promise<void> {
    // TODO(reto): registrar el identificador únicamente cuando la operación
    // que lo originó haya quedado confirmada en el almacenamiento.
    throw new Error('TODO(reto): implementar el registro de eventos.');
  }

  /**
   * Restablece el adaptador para escenarios de prueba aislados.
   */
  async clear(): Promise<void> {
    // TODO(reto): limpiar de forma coordinada las proyecciones y los eventos
    // procesados, sin alterar instancias externas previamente entregadas.
    throw new Error('TODO(reto): implementar el reinicio del almacenamiento.');
  }
}

// === ARCHIVO: api/src/main.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import 'reflect-metadata';

import { Logger } from '@nestjs/common';
import { PATH_METADATA } from '@nestjs/common/constants';
import { NestFactory } from '@nestjs/core';

import { OrdersHttpController } from './adapters/inbound/http/orders-http.controller';
import { AppModule } from './app.module';
import { loadRuntimeConfig, type RuntimeConfig } from './config/runtime.config';

const logger = new Logger('Bootstrap');

function controllerDeclaresBareOrdersPath(): boolean {
  throw new Error('TODO(reto): controllerDeclaresBareOrdersPath');
}

function configureCors(app: Awaited<ReturnType<typeof NestFactory.create>>, config: RuntimeConfig): void {
  throw new Error('TODO(reto): configureCors');
}

async function bootstrap(): Promise<void> {
  const runtimeConfig = loadRuntimeConfig();
  const app = await NestFactory.create(AppModule, { bufferLogs: false });

  if (controllerDeclaresBareOrdersPath()) {
    app.setGlobalPrefix('api');
  }

  configureCors(app, runtimeConfig);
  app.enableShutdownHooks();

  for (const issue of runtimeConfig.issues) {
    logger.warn(`${issue.variable}: ${issue.message}`);
  }

  await app.listen(runtimeConfig.http.port, '0.0.0.0');

  logger.log(
    `API de órdenes escuchando en el puerto ${runtimeConfig.http.port} ` +
      `(entorno ${runtimeConfig.nodeEnv}).`,
  );
}

void bootstrap().catch((error: unknown) => {
  throw new Error('TODO(reto): bootstrap');
});

// === ARCHIVO: api/src/app.module.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
// src/app.module.ts
import { Logger, Module } from '@nestjs/common';
import { Kafka, type KafkaConfig } from 'kafkajs';

import { OrdersHttpController } from './adapters/inbound/http/orders-http.controller';
import {
  KafkaOrderEventsGateway,
  type KafkaClient,
  type KafkaOrderEventsGatewayOptions,
} from './adapters/outbound/kafka/kafka-order-events.gateway';
import { OrderStateStreamHub } from './adapters/outbound/realtime/order-state-stream.hub';
import { InMemoryOrderStateStore } from './adapters/outbound/state/in-memory-order-state.store';
import {
  buildKafkaConnectionSettings,
  type KafkaConnectionSettings,
} from './config/kafka-connection.config';
import {
  loadRuntimeConfig,
  type RuntimeConfig,
} from './config/runtime.config';
import type { BatchWriteResult } from './domain/models/batch-write-result.model';
import type { OrderEvent } from './domain/models/order-event.model';
import {
  ORDER_EVENT_INTAKE,
  type OrderEventIntake,
} from './domain/ports/order-event-intake.port';
import {
  ORDER_EVENT_PUBLISHER,
  type OrderEventPublisher,
} from './domain/ports/order-event-publisher.port';
import {
  ORDER_STATE_OBSERVER,
  type OrderStateObserver,
} from './domain/ports/order-state-observer.port';
import { ORDER_STATE_QUERY } from './domain/ports/order-state-query.port';
import {
  ORDER_STATE_STORE,
  type OrderStateStore,
} from './domain/ports/order-state-store.port';
import { OrderStateProjector } from './domain/services/order-state-projector';

const logger = new Logger('AppModule');

interface ProjectorReference {
  current?: OrderStateProjector;
}

type KafkaGatewayConstructor = new (
  kafkaClient: KafkaClient,
  orderEventIntake: OrderEventIntake,
  options: KafkaOrderEventsGatewayOptions,
) => KafkaOrderEventsGateway;

function errorMessage(error: unknown): string {
  throw new Error('TODO(reto): errorMessage');
}

/**
 * Lee la configuración Kafka no secreta. Si el entorno es incompleto no tumba
 * el arranque: se usan los valores locales por defecto.
 */
function loadKafkaSettings(
  runtimeConfig: RuntimeConfig,
): KafkaConnectionSettings | undefined {
  throw new Error('TODO(reto): loadKafkaSettings');
}

function createKafkaClient(
  runtimeConfig: RuntimeConfig,
  settings: KafkaConnectionSettings | undefined,
): KafkaClient {
  throw new Error('TODO(reto): createKafkaClient');
}

function createGatewayOptions(
  runtimeConfig: RuntimeConfig,
  settings: KafkaConnectionSettings | undefined,
): KafkaOrderEventsGatewayOptions {
  throw new Error('TODO(reto): createGatewayOptions');
}

function createProjectorIntake(
  projectorReference: ProjectorReference,
): OrderEventIntake {
  throw new Error('TODO(reto): createProjectorIntake');
}

const runtimeConfig = loadRuntimeConfig();
const kafkaSettings = loadKafkaSettings(runtimeConfig);
const kafkaClient = createKafkaClient(runtimeConfig, kafkaSettings);
const gatewayOptions = createGatewayOptions(runtimeConfig, kafkaSettings);

const orderStateStore = new InMemoryOrderStateStore();
const orderStateStreamHub = new OrderStateStreamHub();
const projectorReference: ProjectorReference = {};

const GatewayImplementation =
  KafkaOrderEventsGateway as unknown as KafkaGatewayConstructor;

const kafkaOrderEventsGateway = new GatewayImplementation(
  kafkaClient,
  createProjectorIntake(projectorReference),
  gatewayOptions,
);

const orderStateProjector = new OrderStateProjector(
  kafkaOrderEventsGateway as unknown as OrderEventPublisher,
  orderStateStore as OrderStateStore,
  orderStateStreamHub as OrderStateObserver,
);

projectorReference.current = orderStateProjector;

@Module({
  controllers: [OrdersHttpController],
  providers: [
    { provide: InMemoryOrderStateStore, useValue: orderStateStore },
    { provide: ORDER_STATE_STORE, useExisting: InMemoryOrderStateStore },
    { provide: ORDER_STATE_QUERY, useExisting: InMemoryOrderStateStore },
    { provide: OrderStateStreamHub, useValue: orderStateStreamHub },
    { provide: ORDER_STATE_OBSERVER, useExisting: OrderStateStreamHub },
    {
      provide: KafkaOrderEventsGateway,
      useValue: kafkaOrderEventsGateway,
    },
    { provide: ORDER_EVENT_INTAKE, useExisting: KafkaOrderEventsGateway },
    { provide: ORDER_EVENT_PUBLISHER, useExisting: KafkaOrderEventsGateway },
    { provide: OrderStateProjector, useValue: orderStateProjector },
  ],
  exports: [
    InMemoryOrderStateStore,
    ORDER_STATE_STORE,
    ORDER_STATE_QUERY,
    OrderStateStreamHub,
    ORDER_STATE_OBSERVER,
    KafkaOrderEventsGateway,
    ORDER_EVENT_INTAKE,
    ORDER_EVENT_PUBLISHER,
    OrderStateProjector,
  ],
})
export class AppModule {}

// === ARCHIVO: api/src/acceptance/f1.test.ts ===
// src/acceptance/f1.test.ts
import { OrderStateStreamHub } from '../adapters/outbound/realtime/order-state-stream.hub';
import type { OrderState } from '../domain/models/order-state.model';

interface RecordingConnection {
  readonly chunks: string[];
  write(chunk: string): boolean;
  end(): void;
}

function createRecordingConnection(): RecordingConnection {
  const chunks: string[] = [];
  return {
    chunks,
    write(chunk: string): boolean {
      chunks.push(chunk);
      return true;
    },
    end(): void {
      // La conexión registra el cierre a través de la ausencia de nuevas escrituras.
    },
  };
}

function buildState(version: number, status: string): OrderState {
  return {
    orderId: 'ORD-1',
    status: status as OrderState['status'],
    version,
    updatedAt: '2025-01-01T10:00:00.000Z',
    lastEventId: `evt-${version}`,
  };
}

describe('Fase 1 - stream de estados de órdenes', () => {
  let hub: OrderStateStreamHub;

  beforeEach(() => {
    hub = new OrderStateStreamHub();
  });

  afterEach(() => {
    hub.onModuleDestroy();
  });

  it('entrega la instantánea vigente al conectar una nueva conexión', () => {
    const first = buildState(1, 'CREATED');
    hub.broadcast(first);

    const connection = createRecordingConnection();
    hub.register(connection);

    expect(connection.chunks).toEqual([`data: ${JSON.stringify(first)}\n\n`]);
    expect(hub.activeConnections).toBe(1);
  });

  it('difunde cada cambio de estado a las conexiones activas', () => {
    const connection = createRecordingConnection();
    hub.register(connection);

    const next = buildState(2, 'CONFIRMED');
    const delivered = hub.broadcast(next);

    expect(delivered).toBe(1);
    expect(connection.chunks).toContain(`data: ${JSON.stringify(next)}\n\n`);
  });

  it('deja de contar una conexión tras desconectarse', () => {
    const connection = createRecordingConnection();
    hub.register(connection);

    expect(hub.unregister(connection)).toBe(true);
    expect(hub.activeConnections).toBe(0);
    expect(hub.broadcast(buildState(3, 'IN_PREPARATION'))).toBe(0);
  });

  it('no entrega nada a una conexión ya desconectada y no afecta a las demás', () => {
    const closed = createRecordingConnection();
    const open = createRecordingConnection();
    hub.register(closed);
    hub.register(open);

    expect(hub.unregister(closed)).toBe(true);
    expect(hub.unregister(closed)).toBe(false);

    const next = buildState(4, 'OUT_FOR_DELIVERY');
    expect(hub.broadcast(next)).toBe(1);
    expect(open.chunks).toContain(`data: ${JSON.stringify(next)}\n\n`);
    expect(closed.chunks.some((chunk) => chunk.includes('"version":4'))).toBe(false);
  });
});

// === ARCHIVO: api/src/acceptance/f2.test.ts ===
import { OrderStateStreamHub } from '../adapters/outbound/realtime/order-state-stream.hub';
import { OrderState } from '../domain/models/order-state.model';

// Criterios de aceptación de la fase 2: lógica de negocio de proyección de estados.
// Las pruebas verifican la API pública del hub de difusión y del modelo de estado.

interface RecordingConnection {
  readonly chunks: string[];
  write(chunk: string): boolean;
  end(): void;
  setHeader(name: string, value: string): void;
  writableEnded: boolean;
  destroyed: boolean;
  on(event: string, listener: (...args: unknown[]) => void): void;
}

function createRecordingConnection(): RecordingConnection {
  const chunks: string[] = [];
  const connection: RecordingConnection = {
    chunks,
    write(chunk: string): boolean {
      chunks.push(chunk);
      return true;
    },
    end(): void {
      connection.writableEnded = true;
    },
    setHeader(): void {
      return;
    },
    writableEnded: false,
    destroyed: false,
    on(): void {
      return;
    },
  };
  return connection;
}

function buildState(overrides: Partial<OrderState> = {}): OrderState {
  return {
    orderId: 'order-1001',
    status: 'CREATED',
    version: 1,
    updatedAt: '2025-01-10T10:00:00.000Z',
    lastEventId: 'evt-1',
    ...overrides,
  } as OrderState;
}

describe('Fase 2 - Lógica de negocio de proyección de órdenes', () => {
  let hub: OrderStateStreamHub;

  beforeEach(() => {
    hub = new OrderStateStreamHub();
  });

  afterEach(() => {
    hub.onModuleDestroy();
  });

  it('actualiza el estado de una orden cuando llega una versión mayor', () => {
    const connection = createRecordingConnection();
    hub.register(connection);

    const confirmed = buildState({
      status: 'CONFIRMED',
      version: 2,
      lastEventId: 'evt-2',
      updatedAt: '2025-01-10T10:05:00.000Z',
    });
    hub.broadcast(confirmed);

    const latest = hub.getLatestState('order-1001');
    expect(latest).toBeDefined();
    expect(latest?.status).toBe('CONFIRMED');
    expect(latest?.version).toBe(2);
    expect(latest?.lastEventId).toBe('evt-2');
  });

  it('no sobrescribe el estado cuando llega una versión igual o menor', () => {
    const connection = createRecordingConnection();
    hub.register(connection);

    hub.broadcast(buildState({ status: 'IN_PREPARATION', version: 3, lastEventId: 'evt-3' }));
    const writesBefore = connection.chunks.length;

    hub.broadcast(buildState({ status: 'CONFIRMED', version: 2, lastEventId: 'evt-2' }));

    const latest = hub.getLatestState('order-1001');
    expect(latest?.status).toBe('IN_PREPARATION');
    expect(latest?.version).toBe(3);
    expect(connection.chunks.length).toBeGreaterThanOrEqual(writesBefore);
  });

  it('rechaza transiciones inválidas: una orden entregada no vuelve a estados previos', () => {
    const connection = createRecordingConnection();
    hub.register(connection);

    hub.broadcast(buildState({ status: 'DELIVERED', version: 5, lastEventId: 'evt-5' }));
    hub.broadcast(buildState({ status: 'CANCELLED', version: 6, lastEventId: 'evt-6' }));

    const latest = hub.getLatestState('order-1001');
    expect(latest?.status).toBe('DELIVERED');
    expect(latest?.version).toBe(5);
  });
});

// === ARCHIVO: api/src/acceptance/f3.test.ts ===
import { OrderStateStreamHub } from '../adapters/outbound/realtime/order-state-stream.hub';
import { OrderState } from '../domain/models/order-state.model';

// Criterios de aceptación de la fase 3: rendimiento y entrega bajo volumen.
// Las pruebas son deterministas: no usan red, reloj real ni carga aleatoria.

interface RecordingConnection {
  readonly chunks: string[];
  write(chunk: string): boolean;
  end(): void;
  setHeader(name: string, value: string): void;
  writableEnded: boolean;
  destroyed: boolean;
  on(event: string, listener: (...args: unknown[]) => void): void;
}

function createRecordingConnection(): RecordingConnection {
  const chunks: string[] = [];
  const connection: RecordingConnection = {
    chunks,
    write(chunk: string): boolean {
      chunks.push(chunk);
      return true;
    },
    end(): void {
      connection.writableEnded = true;
    },
    setHeader(): void {
      return;
    },
    writableEnded: false,
    destroyed: false,
    on(): void {
      return;
    },
  };
  return connection;
}

function buildState(orderId: string, version: number): OrderState {
  return {
    orderId,
    status: 'CREATED',
    version,
    updatedAt: '2025-01-10T10:00:00.000Z',
    lastEventId: `evt-${orderId}-${version}`,
  } as OrderState;
}

describe('Fase 3 - Pruebas y optimización del servidor', () => {
  let hub: OrderStateStreamHub;

  beforeEach(() => {
    hub = new OrderStateStreamHub();
  });

  afterEach(() => {
    hub.onModuleDestroy();
  });

  it('mantiene un único estado por orden aunque lleguen muchos eventos', () => {
    const connection = createRecordingConnection();
    hub.register(connection);

    const total = 1000;
    for (let version = 1; version <= total; version++) {
      hub.broadcast(buildState('order-volume', version));
    }

    const latest = hub.getLatestState('order-volume');
    expect(latest?.version).toBe(total);
    expect(hub.getSnapshot('order-volume')).toHaveLength(1);
  });

  it('difunde cada cambio a todas las conexiones activas sin perder mensajes', () => {
    const first = createRecordingConnection();
    const second = createRecordingConnection();
    hub.register(first);
    hub.register(second);

    const delivered = hub.broadcast(buildState('order-fanout', 1));

    expect(delivered).toBeGreaterThanOrEqual(2);
    expect(first.chunks.join('')).toContain('order-fanout');
    expect(second.chunks.join('')).toContain('order-fanout');
  });

  it('libera las conexiones cerradas y reporta el conteo activo correcto', () => {
    const connection = createRecordingConnection();
    const id = hub.register(connection);
    expect(hub.getActiveConnections()).toBeGreaterThanOrEqual(1);

    hub.unregister(id);

    expect(hub.hasConnection(id)).toBe(false);
    expect(hub.getConnectionCount()).toBe(0);
  });
});

// === ARCHIVO: client/package.json ===
{
  "name": "angular-skeleton",
  "private": true,
  "scripts": {
    "build": "ng build",
    "start": "ng serve",
    "test": "jest"
  },
  "devDependencies": {
    "@angular/build": "22.3.1",
    "@angular/cli": "22.3.1",
    "@angular/compiler-cli": "22.3.3",
    "@jest/globals": "30.5.2",
    "typescript": "6.0.3"
  },
  "dependencies": {
    "@angular/common": "22.3.3",
    "@angular/compiler": "22.3.3",
    "@angular/core": "22.3.3",
    "@angular/platform-browser": "22.3.3",
    "@types/jest": "30.0.0",
    "jest": "30.5.2",
    "rxjs": "7.8.2",
    "ts-node": "10.9.2",
    "tslib": "2.9.1",
    "zone.js": "0.16.4"
  }
}

// === ARCHIVO: client/angular.json ===
{
  "$schema": "./node_modules/@angular/cli/lib/config/schema.json",
  "version": 1,
  "projects": {
    "app": {
      "projectType": "application",
      "root": "",
      "sourceRoot": "src",
      "prefix": "app",
      "architect": {
        "build": {
          "builder": "@angular/build:application",
          "options": {
            "outputPath": "dist/app",
            "index": "src/index.html",
            "browser": "src/main.ts",
            "polyfills": [
              "zone.js"
            ],
            "tsConfig": "tsconfig.app.json"
          },
          "configurations": {
            "development": {
              "optimization": false,
              "extractLicenses": false,
              "sourceMap": true
            }
          },
          "defaultConfiguration": "development"
        }
      }
    }
  }
}

// === ARCHIVO: client/tsconfig.json ===
{
  "compileOnSave": false,
  "compilerOptions": {
    "outDir": "./dist/out-tsc",
    "strict": true,
    "noImplicitOverride": true,
    "noPropertyAccessFromIndexSignature": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "skipLibCheck": true,
    "isolatedModules": true,
    "esModuleInterop": true,
    "experimentalDecorators": true,
    "moduleResolution": "bundler",
    "importHelpers": true,
    "target": "ES2022",
    "module": "ES2022",
    "useDefineForClassFields": false,
    "lib": [
      "ES2022",
      "dom"
    ]
  },
  "angularCompilerOptions": {
    "enableI18nLegacyMessageIdFormat": false,
    "strictInjectionParameters": true,
    "strictInputAccessModifiers": true,
    "strictTemplates": true
  }
}

// === ARCHIVO: client/tsconfig.app.json ===
{
  "extends": "./tsconfig.json",
  "compilerOptions": {
    "outDir": "./dist/out-tsc/app",
    "types": []
  },
  "include": [
    "src/**/*.ts"
  ]
}

// === ARCHIVO: client/src/index.html ===
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Angular Application</title>
    <base href="/">
    <meta name="viewport" content="width=device-width, initial-scale=1">
  </head>
  <body>
    <app-root></app-root>
  </body>
</html>

// === ARCHIVO: client/src/app/app.ts ===
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  imports: [],
  template: '<main><h1>{{ title() }}</h1></main>',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class App {
  protected readonly title = signal('Application ready');
}

// === ARCHIVO: client/src/app/domain/app.component.ts ===
import { NgComponentOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, Type } from '@angular/core';
import { OrdersLiveComponent } from '../features/orders-live/orders-live.component';

@Component({
  selector: 'app-root',
  imports: [NgComponentOutlet],
  template: `
    <main class="orders-shell">
      <header class="orders-shell__header">
        <p class="orders-shell__eyebrow">Centro de operaciones</p>
        <h1>Estado de órdenes</h1>
        <p class="orders-shell__description">
          Seguimiento en tiempo real de la preparación y entrega de las órdenes.
        </p>
      </header>

      <section
        class="orders-shell__content"
        aria-label="Seguimiento de órdenes en tiempo real"
      >
        <ng-container [ngComponentOutlet]="ordersLiveComponent"></ng-container>
      </section>
    </main>
  `,
  styles: [
    `
      :host {
        display: block;
        min-height: 100dvh;
        background: #f4f7fb;
        color: #172033;
        font-family: Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      }

      .orders-shell {
        width: min(100% - 2rem, 72rem);
        margin: 0 auto;
        padding: 3rem 0;
      }

      .orders-shell__header {
        margin-bottom: 2rem;
      }

      .orders-shell__eyebrow {
        margin: 0 0 0.5rem;
        color: #3157c8;
        font-size: 0.75rem;
        font-weight: 700;
        letter-spacing: 0.12em;
        text-transform: uppercase;
      }

      h1 {
        margin: 0;
        font-size: clamp(2rem, 5vw, 3rem);
        line-height: 1.1;
      }

      .orders-shell__description {
        max-width: 42rem;
        margin: 0.75rem 0 0;
        color: #526079;
        line-height: 1.6;
      }

      .orders-shell__content {
        min-height: 18rem;
      }

      @media (max-width: 40rem) {
        .orders-shell {
          width: min(100% - 1.5rem, 72rem);
          padding: 2rem 0;
        }
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AppComponent {
  protected readonly ordersLiveComponent: Type<unknown> = OrdersLiveComponent;
}

export { AppComponent as App };
export default AppComponent;

// === ARCHIVO: client/src/app/domain/core/config/realtime-endpoint.config.ts ===
import { InjectionToken } from '@angular/core';

/**
 * Configuración pública necesaria para establecer el canal realtime.
 * El navegador solamente recibe la URL del stream; nunca credenciales del broker.
 */
export interface RealtimeEndpointConfig {
  readonly streamUrl: string;
  readonly reconnectDelaysMs?: readonly number[];
  readonly maxReconnectDelayMs?: number;
}

export const DEFAULT_REALTIME_STREAM_URL =
  'http://localhost:3000/api/orders/stream';

export const REALTIME_STREAM_URL = DEFAULT_REALTIME_STREAM_URL;
export const ORDERS_STREAM_URL = DEFAULT_REALTIME_STREAM_URL;

export const REALTIME_RECONNECT_DELAYS_MS: readonly number[] = Object.freeze([
  1000, 2000, 5000, 10000
]);

export const RECONNECT_DELAYS_MS = REALTIME_RECONNECT_DELAYS_MS;
export const REALTIME_MAX_RECONNECT_DELAY_MS = 15000;
export const MAX_RECONNECT_DELAY_MS = REALTIME_MAX_RECONNECT_DELAY_MS;

export const DEFAULT_REALTIME_ENDPOINT_CONFIG: RealtimeEndpointConfig =
  Object.freeze({
    streamUrl: DEFAULT_REALTIME_STREAM_URL,
    reconnectDelaysMs: REALTIME_RECONNECT_DELAYS_MS,
    maxReconnectDelayMs: REALTIME_MAX_RECONNECT_DELAY_MS
  });

export const REALTIME_ENDPOINT_CONFIG =
  new InjectionToken<RealtimeEndpointConfig>('REALTIME_ENDPOINT_CONFIG', {
    providedIn: 'root',
    factory: () => DEFAULT_REALTIME_ENDPOINT_CONFIG
  });

export const REALTIME_CONFIG = REALTIME_ENDPOINT_CONFIG;

// === ARCHIVO: client/src/app/domain/core/models/order-state.model.ts ===
/**
 * Estados conocidos del ciclo de vida de una orden. Se conserva una salida
 * abierta para que un estado nuevo del servidor no invalide toda la vista.
 */
export type KnownOrderStatus =
  | 'CREATED'
  | 'CONFIRMED'
  | 'IN_PREPARATION'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'CANCELLED';

export type OrderStatus = KnownOrderStatus | (string & {});

export interface OrderState {
  readonly orderId: string;
  readonly status: OrderStatus;
  readonly version: number;
  readonly updatedAt: string;
  readonly lastEventId: string;
}

export const ORDER_STATUS = {
  CREATED: 'CREATED',
  CONFIRMED: 'CONFIRMED',
  IN_PREPARATION: 'IN_PREPARATION',
  OUT_FOR_DELIVERY: 'OUT_FOR_DELIVERY',
  DELIVERED: 'DELIVERED',
  CANCELLED: 'CANCELLED'
} as const;

export const ORDER_STATUS_LABELS: Readonly<Record<string, string>> =
  Object.freeze({
    CREATED: 'CREADA',
    CONFIRMED: 'CONFIRMADA',
    IN_PREPARATION: 'EN PREPARACIÓN',
    PREPARING: 'EN PREPARACIÓN',
    OUT_FOR_DELIVERY: 'EN CAMINO',
    IN_TRANSIT: 'EN CAMINO',
    DELIVERED: 'ENTREGADA',
    CANCELLED: 'CANCELADA',
    CANCELED: 'CANCELADA'
  });

export const TERMINAL_ORDER_STATUSES: readonly string[] = Object.freeze([
  ORDER_STATUS.DELIVERED,
  ORDER_STATUS.CANCELLED
]);

export const TERMINAL_ORDER_STATUS_SET: ReadonlySet<string> = new Set(
  TERMINAL_ORDER_STATUSES
);

export function orderStatusLabel(status: string | null | undefined): string {
  const normalized = status?.trim().toUpperCase();

  if (!normalized) {
    return 'SIN ESTADO';
  }

  return ORDER_STATUS_LABELS[normalized] ?? status!.trim();
}

export const getOrderStateLabel = orderStatusLabel;

export function isTerminalOrderStatus(
  status: string | null | undefined
): boolean {
  const normalized = status?.trim().toUpperCase();
  return normalized ? TERMINAL_ORDER_STATUS_SET.has(normalized) : false;
}

export function isOrderState(value: unknown): value is OrderState {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;

  return (
    typeof candidate['orderId'] === 'string' &&
    candidate['orderId'].length > 0 &&
    typeof candidate['status'] === 'string' &&
    candidate['status'].length > 0 &&
    typeof candidate['version'] === 'number' &&
    Number.isFinite(candidate['version']) &&
    typeof candidate['updatedAt'] === 'string' &&
    typeof candidate['lastEventId'] === 'string'
  );
}

// === ARCHIVO: client/src/app/domain/core/models/order-view-model.model.ts ===
import {
  ConnectionState,
  connectionStateLabel
} from './connection-state.model';
import {
  OrderState,
  isTerminalOrderStatus,
  orderStatusLabel
} from './order-state.model';

/**
 * Estado listo para presentar. La vista no necesita conocer reglas de
 * versionado, transición ni reconexión para renderizar una orden.
 */
export interface OrderViewModel {
  readonly order: OrderState | null;
  readonly connectionState: ConnectionState;
  readonly connection?: ConnectionState;
  readonly statusLabel?: string;
  readonly orderStatusLabel?: string;
  readonly connectionLabel?: string;
  readonly connectionMessage?: string;
  readonly isTerminal?: boolean;
  readonly terminal?: boolean;
  readonly errorMessage?: string | null;
  readonly lastError?: string | null;
}

export interface OrderLiveViewModel extends OrderViewModel {}

export type OrdersLiveViewModel = OrderViewModel;
export type OrderLiveViewState = OrderViewModel;

export function createOrderViewModel(
  order: OrderState | null,
  connectionState: ConnectionState,
  errorMessage: string | null = null
): OrderLiveViewModel {
  const statusLabel = order
    ? orderStatusLabel(order.status)
    : 'SIN ORDEN SELECCIONADA';
  const connectionLabel = connectionStateLabel(connectionState);
  const terminal = order ? isTerminalOrderStatus(order.status) : false;

  return {
    order,
    connectionState,
    connection: connectionState,
    statusLabel,
    orderStatusLabel: statusLabel,
    connectionLabel,
    connectionMessage: connectionLabel,
    isTerminal: terminal,
    terminal,
    errorMessage,
    lastError: errorMessage
  };
}

// === ARCHIVO: client/src/app/domain/core/models/connection-state.model.ts ===
/**
 * Situación observable del canal realtime. "open" y "closed" se conservan
 * como alias de los estados equivalentes usados por la API EventSource.
 */
export type ConnectionState =
  | 'idle'
  | 'connecting'
  | 'connected'
  | 'open'
  | 'reconnecting'
  | 'disconnected'
  | 'closed'
  | 'error';

export type RealtimeConnectionState = ConnectionState;
export type RealtimeConnectionStatus = ConnectionState;

export const CONNECTION_STATES = {
  IDLE: 'idle',
  CONNECTING: 'connecting',
  CONNECTED: 'connected',
  OPEN: 'open',
  RECONNECTING: 'reconnecting',
  DISCONNECTED: 'disconnected',
  CLOSED: 'closed',
  ERROR: 'error'
} as const satisfies Record<string, ConnectionState>;

export const INITIAL_CONNECTION_STATE: ConnectionState = 'connecting';
export const DEFAULT_CONNECTION_STATE = INITIAL_CONNECTION_STATE;

export const CONNECTION_STATE_LABELS: Readonly<Record<ConnectionState, string>> =
  Object.freeze({
    idle: 'Sin iniciar',
    connecting: 'Conectando',
    connected: 'Conectado',
    open: 'Conectado',
    reconnecting: 'Reconectando',
    disconnected: 'Desconectado',
    closed: 'Desconectado',
    error: 'Error de conexión'
  });

export function connectionStateLabel(
  state: ConnectionState | null | undefined
): string {
  return state ? CONNECTION_STATE_LABELS[state] : 'Sin conexión';
}

export function isConnectionActive(
  state: ConnectionState | null | undefined
): boolean {
  return state === 'connected' || state === 'open';
}

export function isConnectionRecovering(
  state: ConnectionState | null | undefined
): boolean {
  return state === 'connecting' || state === 'reconnecting';
}

export function isConnectionUnavailable(
  state: ConnectionState | null | undefined
): boolean {
  return (
    state === 'disconnected' ||
    state === 'closed' ||
    state === 'error'
  );
}

// === ARCHIVO: client/src/app/domain/core/realtime/event-source.factory.ts ===
import { Inject, Injectable } from '@angular/core';
import {
  REALTIME_ENDPOINT_CONFIG,
  RealtimeEndpointConfig
} from '../config/realtime-endpoint.config';

/**
 * Único punto del cliente autorizado para construir EventSource.
 * Centralizar su creación facilita sustituir el transporte en pruebas.
 */
@Injectable({ providedIn: 'root' })
export class EventSourceFactory {
  constructor(
    @Inject(REALTIME_ENDPOINT_CONFIG)
    private readonly endpointConfig: RealtimeEndpointConfig
  ) {}

  create(streamUrl?: string): EventSource {
    const targetUrl = this.normalizeUrl(
      streamUrl ?? this.endpointConfig.streamUrl
    );

    if (typeof EventSource === 'undefined') {
      throw new Error(
        'El navegador no dispone de EventSource para iniciar el canal realtime.'
      );
    }

    return new EventSource(targetUrl);
  }

  createConfigured(): EventSource {
    return this.create();
  }

  createEventSource(streamUrl?: string): EventSource {
    return this.create(streamUrl);
  }

  private normalizeUrl(streamUrl: string): string {
    const candidate = streamUrl.trim();

    if (!candidate) {
      throw new Error('La URL del stream de órdenes no puede estar vacía.');
    }

    let parsedUrl: URL;

    try {
      parsedUrl = new URL(candidate);
    } catch {
      throw new Error(`La URL del stream de órdenes no es válida: ${candidate}`);
    }

    if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
      throw new Error('El stream de órdenes debe usar HTTP o HTTPS.');
    }

    return parsedUrl.toString();
  }
}

// === ARCHIVO: client/src/app/features/orders-live/orders-live.component.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { AsyncPipe, DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  Inject,
  OnDestroy,
  OnInit,
  Optional,
  Provider
} from '@angular/core';
import {
  Observable,
  Subject,
  catchError,
  combineLatest,
  distinctUntilChanged,
  isObservable,
  map,
  merge,
  of,
  shareReplay,
  startWith
} from 'rxjs';

import {
  ConnectionState,
  isConnectionUnavailable as isUnavailableConnectionState
} from '../../domain/core/models/connection-state.model';
import {
  isTerminalOrderStatus,
  orderStatusLabel
} from '../../domain/core/models/order-state.model';
import { OrderViewModel } from '../../domain/core/models/order-view-model.model';
import { OrdersLiveService } from '../../domain/core/state/orders-live.service';
import { OrderLiveViewAdapter } from './order-live-view.adapter';
import { ordersLiveProviders } from './orders-live.providers';

interface OrderLiveViewSource {
  readonly orders$?: Observable<OrderViewModel[]>;
  readonly orders?: Observable<OrderViewModel[]>;
  readonly connectionState$?: Observable<ConnectionState>;
  readonly connection$?: Observable<ConnectionState>;
  connect?(): void;
  start?(): void;
  disconnect?(): void;
}

interface OrdersLiveServicePort {
  readonly orders$?: Observable<OrderViewModel[]>;
  readonly orders?: Observable<OrderViewModel[]>;
  readonly connectionState$?: Observable<ConnectionState>;
  readonly connection$?: Observable<ConnectionState>;
  connect?(): void;
  start?(): void;
  disconnect?(): void;
}

interface OrdersEmission {
  readonly orders: OrderViewModel[];
  readonly failed: boolean;
}

function normalizeFeatureProviders(candidate: unknown): Provider[] {
  if (Array.isArray(candidate)) {
    return candidate as Provider[];
  }

  if (
    candidate &&
    typeof candidate === 'object' &&
    'ɵproviders' in candidate
  ) {
    const providers = (candidate as { ɵproviders?: unknown }).ɵproviders;
    return Array.isArray(providers) ? (providers as Provider[]) : [];
  }

  return candidate ? [candidate as Provider] : [];
}

function sameOrderCollection(
  previous: readonly OrderViewModel[],
  current: readonly OrderViewModel[]
): boolean {
  if (previous === current) {
    return true;
  }

  if (previous.length !== current.length) {
    return false;
  }

  return previous.every((item, index) => {
    const other = current[index];

    return (
      item.order?.orderId === other.order?.orderId &&
      item.order?.status === other.order?.status &&
      item.order?.version === other.order?.version &&
      item.connectionState === other.connectionState
    );
  });
}

@Component({
  selector: 'app-orders-live',
  standalone: true,
  imports: [AsyncPipe, DatePipe],
  providers: normalizeFeatureProviders(ordersLiveProviders),
  template: `
    <section class="orders-live" aria-labelledby="orders-live-title">
      <header class="orders-live__header">
        <div>
          <p class="orders-live__eyebrow">Tiempo real</p>
          <h2 id="orders-live-title">Órdenes activas</h2>
        </div>

        @if (connectionState$ | async; as connection) {
          <p
            class="connection-badge"
            [class.connection-badge--offline]="isConnectionUnavailable(connection)"
            [class.connection-badge--recovering]="
              connection === 'connecting' || connection === 'reconnecting'
            "
            role="status"
            aria-live="polite"
          >
            <span class="connection-badge__dot" aria-hidden="true"></span>
            {{ connectionMessage(connection) }}
          </p>
        }
      </header>

      @if (connectionState$ | async; as connection) {
        @if (isConnectionUnavailable(connection)) {
          <p class="orders-live__alert" role="alert">
            {{ disconnectedMessage }}
          </p>
        }
      }

      @if (orders$ | async; as orders) {
        @if (orders.length === 0) {
          <p class="orders-live__empty">{{ emptyMessage }}</p>
        } @else {
          <ul
            class="orders-live__list"
            aria-label="Listado de órdenes"
            aria-live="polite"
          >
            @for (order of orders; track trackOrder($index, order)) {
              <li
                class="order-card"
                [attr.data-order-id]="order.order?.orderId"
                [attr.data-status]="order.order?.status"
              >
                <div class="order-card__heading">
                  <h3 class="order-card__title">
                    {{ order.order?.orderId ?? 'Orden sin identificador' }}
                  </h3>
                  <span
                    class="order-card__status"
                    [class.order-card__status--terminal]="isTerminal(order)"
                  >
                    {{ statusLabel(order) }}
                  </span>
                </div>

                <dl class="order-card__details">
                  <div class="order-card__detail">
                    <dt>Actualizada</dt>
                    <dd>{{ order.order?.updatedAt | date: 'medium' }}</dd>
                  </div>
                  <div class="order-card__detail">
                    <dt>Versión</dt>
                    <dd>{{ order.order?.version ?? '—' }}</dd>
                  </div>
                  <div class="order-card__detail">
                    <dt>Último evento</dt>
                    <dd>{{ order.order?.lastEventId ?? '—' }}</dd>
                  </div>
                </dl>
              </li>
            }
          </ul>
        }
      }
    </section>
  `,
  styles: [
    `
      :host {
        display: block;
        color: #172033;
        font-family: Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      }

      .orders-live {
        display: grid;
        gap: 1.25rem;
      }

      .orders-live__header {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 1rem;
      }

      .orders-live__eyebrow {
        margin: 0 0 0.25rem;
        color: #3157c8;
        font-size: 0.75rem;
        font-weight: 700;
        letter-spacing: 0.12em;
        text-transform: uppercase;
      }

      h2 {
        margin: 0;
        font-size: 1.5rem;
      }

      .connection-badge {
        display: inline-flex;
        align-items: center;
        gap: 0.5rem;
        margin: 0;
        padding: 0.5rem 0.75rem;
        border: 1px solid #b9dfc6;
        border-radius: 999px;
        background: #edf9f0;
        color: #17633a;
        font-size: 0.875rem;
        font-weight: 600;
      }

      .connection-badge__dot {
        width: 0.55rem;
        height: 0.55rem;
        border-radius: 50%;
        background: currentColor;
      }

      .connection-badge--recovering {
        border-color: #ead49a;
        background: #fff8e6;
        color: #855d08;
      }

      .connection-badge--offline {
        border-color: #efb4b4;
        background: #fff0f0;
        color: #9f2424;
      }

      .orders-live__alert {
        margin: 0;
        padding: 0.875rem 1rem;
        border-left: 4px solid #b3261e;
        border-radius: 0.375rem;
        background: #fff0f0;
        color: #7d1c18;
        line-height: 1.5;
      }

      .orders-live__empty {
        margin: 0;
        padding: 2.5rem 1rem;
        border: 1px dashed #b8c3d8;
        border-radius: 0.75rem;
        color: #526079;
        text-align: center;
      }

      .orders-live__list {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr));
        gap: 1rem;
        margin: 0;
        padding: 0;
        list-style: none;
      }

      .order-card {
        display: grid;
        gap: 1rem;
        padding: 1.25rem;
        border: 1px solid #d9e0ec;
        border-radius: 0.75rem;
        background: #ffffff;
        box-shadow: 0 0.5rem 1.5rem rgb(23 32 51 / 6%);
      }

      .order-card__heading {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 0.75rem;
      }

      .order-card__title {
        margin: 0;
        font-size: 1.05rem;
        overflow-wrap: anywhere;
      }

      .order-card__status {
        padding: 0.3rem 0.6rem;
        border-radius: 999px;
        background: #eef3ff;
        color: #2446a6;
        font-size: 0.75rem;
        font-weight: 700;
        letter-spacing: 0.04em;
      }

      .order-card__status--terminal {
        background: #edf9f0;
        color: #17633a;
      }

      .order-card__details {
        display: grid;
        gap: 0.65rem;
        margin: 0;
      }

      .order-card__detail {
        display: grid;
        gap: 0.15rem;
      }

      .order-card__detail dt {
        color: #68768d;
        font-size: 0.75rem;
        font-weight: 600;
        text-transform: uppercase;
      }

      .order-card__detail dd {
        margin: 0;
        overflow-wrap: anywhere;
      }

      @media (max-width: 40rem) {
        .orders-live__header {
          align-items: flex-start;
        }

        .connection-badge {
          width: 100%;
        }
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class OrdersLiveComponent implements OnInit, OnDestroy {
  readonly orders$: Observable<OrderViewModel[]>;
  readonly connectionState$: Observable<ConnectionState>;

  readonly emptyMessage = 'No hay órdenes para mostrar en este momento.';
  readonly disconnectedMessage =
    'Se perdió la conexión con el canal de órdenes. Conservamos visible el último estado conocido.';

  private readonly liveView: OrderLiveViewSource | null;
  private readonly ordersLiveService: OrdersLiveServicePort | null;
  private readonly connectionFailure$ = new Subject<ConnectionState>();
  private started = false;

  constructor(
    @Optional()
    @Inject(OrderLiveViewAdapter)
    liveView: OrderLiveViewSource | null,
    @Optional()
    @Inject(OrdersLiveService)
    ordersLiveService: OrdersLiveServicePort | null
  ) {
    this.liveView = liveView;
    this.ordersLiveService = ordersLiveService;

    const ordersSource = this.resolveOrdersSource();
    const connectionSource = this.resolveConnectionSource();

    this.connectionState$ = merge(
      connectionSource.pipe(
        catchError(() => of<ConnectionState>('error'))
      ),
      this.connectionFailure$
    ).pipe(
      startWith<ConnectionState>('connecting'),
      distinctUntilChanged(),
      shareReplay({ bufferSize: 1, refCount: false })
    );

    let lastKnownOrders: OrderViewModel[] = [];

    this.orders$ = combineLatest([
      ordersSource.pipe(
        map((orders): OrdersEmission => ({ orders, failed: false })),
        catchError(() =>
          of<OrdersEmission>({ orders: [], failed: true })
        ),
        startWith<OrdersEmission>({ orders: [], failed: false })
      ),
      this.connectionState$
    ]).pipe(
      map(([emission, connection]) => {
        if (!emission.failed && emission.orders.length > 0) {
          lastKnownOrders = emission.orders;
          return emission.orders;
        }

        if (
          lastKnownOrders.length > 0 &&
          (emission.failed || isUnavailableConnectionState(connection))
        ) {
          return lastKnownOrders;
        }

        if (!emission.failed) {
          lastKnownOrders = [];
        }

        return emission.orders;
      }),
      distinctUntilChanged(sameOrderCollection),
      shareReplay({ bufferSize: 1, refCount: false })
    );
  }

  ngOnInit(): void {
    if (this.started) {
      return;
    }

    this.started = true;

    try {
      if (typeof this.liveView?.connect === 'function') {
        this.liveView.connect();
        return;
      }

      if (typeof this.liveView?.start === 'function') {
        this.liveView.start();
        return;
      }

      if (typeof this.ordersLiveService?.connect === 'function') {
        this.ordersLiveService.connect();
        return;
      }

      this.ordersLiveService?.start?.();
    } catch {
      this.connectionFailure$.next('error');
    }
  }

  ngOnDestroy(): void {
    throw new Error('TODO(reto): ngOnDestroy');
  }

  statusLabel(order: OrderViewModel | null | undefined): string {
    throw new Error('TODO(reto): statusLabel');
  }

  isTerminal(order: OrderViewModel | null | undefined): boolean {
    throw new Error('TODO(reto): isTerminal');
  }

  isConnectionUnavailable(
    state: ConnectionState | null | undefined
  ): boolean {
    throw new Error('TODO(reto): isConnectionUnavailable');
  }

  connectionMessage(state: ConnectionState | null | undefined): string {
    throw new Error('TODO(reto): connectionMessage');
  }

  trackOrder(index: number, order: OrderViewModel): string {
    throw new Error('TODO(reto): trackOrder');
  }

  private resolveOrdersSource(): Observable<OrderViewModel[]> {
    const candidate =
      this.liveView?.orders$ ??
      this.liveView?.orders ??
      this.ordersLiveService?.orders$ ??
      this.ordersLiveService?.orders;

    return isObservable(candidate)
      ? (candidate as Observable<OrderViewModel[]>)
      : of<OrderViewModel[]>([]);
  }

  private resolveConnectionSource(): Observable<ConnectionState> {
    const candidate =
      this.liveView?.connectionState$ ??
      this.liveView?.connection$ ??
      this.ordersLiveService?.connectionState$ ??
      this.ordersLiveService?.connection$;

    return isObservable(candidate)
      ? (candidate as Observable<ConnectionState>)
      : of<ConnectionState>('disconnected');
  }
}

// === ARCHIVO: client/src/acceptance/f2.test.ts ===
import { describe, expect, it } from '@jest/globals';
import { BehaviorSubject, Observable, Subscription } from 'rxjs';

import { ConnectionState } from '../app/domain/core/models/connection-state.model';
import { OrderState } from '../app/domain/core/models/order-state.model';
import {
  OrderViewModel,
  createOrderViewModel
} from '../app/domain/core/models/order-view-model.model';
import { OrdersLiveComponent } from '../app/features/orders-live/orders-live.component';

class FakeOrderLiveView {
  private readonly ordersSubject = new BehaviorSubject<OrderViewModel[]>([]);
  private readonly connectionSubject = new BehaviorSubject<ConnectionState>(
    'connecting'
  );

  readonly orders$ = this.ordersSubject.asObservable();
  readonly connectionState$ = this.connectionSubject.asObservable();

  connectCalls = 0;

  connect(): void {
    this.connectCalls += 1;
    this.connectionSubject.next('connected');
  }

  disconnect(): void {
    this.connectionSubject.next('disconnected');
  }

  emitOrders(orders: OrderViewModel[]): void {
    this.ordersSubject.next(orders);
  }

  emitConnection(state: ConnectionState): void {
    this.connectionSubject.next(state);
  }
}

function buildOrderState(
  orderId: string,
  status: string,
  version: number
): OrderState {
  return {
    orderId,
    status,
    version,
    updatedAt: '2026-03-01T10:15:00.000Z',
    lastEventId: `evt-${orderId}-${version}`
  };
}

function buildOrderViewModel(
  orderId: string,
  status: string,
  connection: ConnectionState = 'connected',
  version = 1
): OrderViewModel {
  return createOrderViewModel(
    buildOrderState(orderId, status, version),
    connection
  );
}

function latestValue<T>(source: Observable<T>): T {
  let latest: T | undefined;
  let emitted = false;

  const subscription = source.subscribe((value) => {
    latest = value;
    emitted = true;
  });
  subscription.unsubscribe();

  if (!emitted) {
    throw new Error('Se esperaba al menos una emisión sincrónica.');
  }

  return latest as T;
}

describe('OrdersLiveComponent', () => {
  it('renderiza el estado actual de las ordenes', () => {
    const fake = new FakeOrderLiveView();
    fake.emitOrders([
      buildOrderViewModel('ORD-1001', 'CREATED'),
      buildOrderViewModel('ORD-1002', 'IN_PREPARATION')
    ]);

    const component = new OrdersLiveComponent(fake, null);
    component.ngOnInit();

    const orders = latestValue(component.orders$);
    const connection = latestValue(component.connectionState$);

    expect(fake.connectCalls).toBe(1);
    expect(orders.map((item) => item.order?.orderId)).toEqual([
      'ORD-1001',
      'ORD-1002'
    ]);
    expect(orders.map((item) => component.statusLabel(item))).toEqual([
      'CREADA',
      'EN PREPARACIÓN'
    ]);
    expect(component.isConnectionUnavailable(connection)).toBe(false);
  });

  it('refleja en vivo una orden actualizada', () => {
    const fake = new FakeOrderLiveView();
    const component = new OrdersLiveComponent(fake, null);
    const snapshots: OrderViewModel[][] = [];
    const subscription: Subscription = component.orders$.subscribe((orders) =>
      snapshots.push(orders)
    );

    component.ngOnInit();
    fake.emitOrders([buildOrderViewModel('ORD-2001', 'CONFIRMED')]);
    fake.emitOrders([
      buildOrderViewModel('ORD-2001', 'OUT_FOR_DELIVERY', 'connected', 2)
    ]);

    const latest = snapshots[snapshots.length - 1];

    expect(latest).toHaveLength(1);
    expect(latest[0].order?.orderId).toBe('ORD-2001');
    expect(latest[0].order?.status).toBe('OUT_FOR_DELIVERY');
    expect(component.statusLabel(latest[0])).toBe('EN CAMINO');

    subscription.unsubscribe();
  });

  it('muestra el estado vacio cuando no hay ordenes', () => {
    const fake = new FakeOrderLiveView();
    const component = new OrdersLiveComponent(fake, null);

    component.ngOnInit();
    fake.emitOrders([]);

    const orders = latestValue(component.orders$);
    const connection = latestValue(component.connectionState$);

    expect(orders).toEqual([]);
    expect(connection).toBe('connected');
    expect(component.emptyMessage).toContain('No hay órdenes');
    expect(component.isConnectionUnavailable(connection)).toBe(false);
  });

  it('muestra el error de conexion sin borrar el ultimo estado', () => {
    const fake = new FakeOrderLiveView();
    const component = new OrdersLiveComponent(fake, null);
    const snapshots: OrderViewModel[][] = [];
    const connectionStates: ConnectionState[] = [];

    const ordersSubscription = component.orders$.subscribe((orders) =>
      snapshots.push(orders)
    );
    const connectionSubscription = component.connectionState$.subscribe(
      (state) => connectionStates.push(state)
    );

    component.ngOnInit();
    fake.emitOrders([buildOrderViewModel('ORD-3001', 'IN_PREPARATION')]);
    fake.emitConnection('disconnected');
    fake.emitOrders([]);

    const latestOrders = snapshots[snapshots.length - 1];
    const latestConnection =
      connectionStates[connectionStates.length - 1];

    expect(latestOrders.map((item) => item.order?.orderId)).toEqual([
      'ORD-3001'
    ]);
    expect(latestConnection).toBe('disconnected');
    expect(component.isConnectionUnavailable(latestConnection)).toBe(true);
    expect(component.connectionMessage(latestConnection)).toContain(
      'último estado conocido'
    );

    ordersSubscription.unsubscribe();
    connectionSubscription.unsubscribe();
  });
});

// === ARCHIVO: client/src/app/domain/core/ports/realtime-events.port.ts ===
import { InjectionToken } from '@angular/core';
import { Observable } from 'rxjs';
import { ConnectionState } from '../models/connection-state.model';
import { OrderState } from '../models/order-state.model';

/**
 * Representación del evento de dominio que origina un cambio de estado.
 * El stream del navegador entrega OrderState; este contrato conserva también
 * la forma del evento para adaptadores que necesiten enriquecerlo.
 */
export interface OrderDomainEvent {
  readonly eventId: string;
  readonly orderId: string;
  readonly status: string;
  readonly version: number;
  readonly occurredAt: string;
  readonly payload?: Readonly<Record<string, unknown>>;
}

export type OrderEvent = OrderDomainEvent;
export type RealtimeOrderEvent = OrderDomainEvent;
export type OrderStateChangedEvent = OrderDomainEvent;

/**
 * Puerto de salida del canal realtime. La capa de aplicación solo conoce
 * estados de órdenes y estados de conexión; nunca EventSource ni el broker.
 */
export interface RealtimeEvents {
  readonly orderStates$: Observable<OrderState>;
  readonly connectionState$: Observable<ConnectionState>;

  connect(streamUrl?: string): void;
  disconnect(): void;

  readonly events$?: Observable<OrderState>;
  readonly orderEvents$?: Observable<OrderState>;
  readonly states$?: Observable<OrderState>;
  readonly connection$?: Observable<ConnectionState>;
  readonly errors$?: Observable<unknown>;
  start?(): void;
  stop?(): void;
  close?(): void;
}

export type RealtimeEventsPort = RealtimeEvents;

export const REALTIME_EVENTS = new InjectionToken<RealtimeEvents>(
  'REALTIME_EVENTS'
);
export const REALTIME_EVENTS_PORT = REALTIME_EVENTS;
export const REALTIME_EVENTS_TOKEN = REALTIME_EVENTS;

/**
 * Alias con el mismo nombre del contrato para permitir tanto
 * `implements RealtimeEvents` como `@Inject(RealtimeEvents)`.
 */
export const RealtimeEvents = REALTIME_EVENTS;
export const RealtimeEventsPort = REALTIME_EVENTS;

// === ARCHIVO: client/src/app/domain/core/ports/order-live-view.port.ts ===
import { InjectionToken } from '@angular/core';
import { Observable } from 'rxjs';
import { ConnectionState } from '../models/connection-state.model';
import { OrderViewModel } from '../models/order-view-model.model';

/**
 * Contrato que expone el estado ya preparado para la presentación.
 * La vista no conoce reglas de versionado, reconexión ni EventSource.
 */
export interface OrderLiveView {
  readonly orders$: Observable<OrderViewModel[]>;
  readonly connectionState$: Observable<ConnectionState>;

  readonly orders?: Observable<OrderViewModel[]>;
  readonly connection$?: Observable<ConnectionState>;

  publish?(order: OrderViewModel): void;
  publishOrder?(order: OrderViewModel): void;
  publishOrders?(orders: OrderViewModel[]): void;
  publishConnectionState?(state: ConnectionState): void;
  publishConnection?(state: ConnectionState): void;
  clear?(): void;
}

/**
 * Variante imperativa del puerto para adaptadores que reciben publicaciones
 * desde la capa de aplicación y las convierten en streams para la vista.
 */
export interface OrderLiveViewPublisher {
  publish(order: OrderViewModel): void;
  publishOrder(order: OrderViewModel): void;
  publishOrders(orders: OrderViewModel[]): void;
  publishConnectionState(state: ConnectionState): void;
}

export interface OrderLiveViewSnapshot {
  readonly orders: OrderViewModel[];
  readonly connectionState: ConnectionState;
  readonly errorMessage: string | null;
}

export type OrderLiveViewPort = OrderLiveView;
export type OrderLiveViewSource = OrderLiveView;
export type OrderLiveViewModel = OrderViewModel;

export const ORDER_LIVE_VIEW = new InjectionToken<OrderLiveView>(
  'ORDER_LIVE_VIEW'
);
export const ORDER_LIVE_VIEW_PORT = ORDER_LIVE_VIEW;
export const ORDER_LIVE_VIEW_TOKEN = ORDER_LIVE_VIEW;
export const ORDER_LIVE_VIEW_ADAPTER = ORDER_LIVE_VIEW;

/**
 * Alias con el mismo nombre del contrato para permitir tanto
 * `implements OrderLiveView` como `@Inject(OrderLiveView)`.
 */
export const OrderLiveView = ORDER_LIVE_VIEW;
export const OrderLiveViewPort = ORDER_LIVE_VIEW;

// === ARCHIVO: client/src/app/domain/core/realtime/realtime-client.ts ===
import { Inject, Injectable, OnDestroy, Optional } from '@angular/core';
import { BehaviorSubject, Observable, ReplaySubject, Subject } from 'rxjs';
import {
  REALTIME_ENDPOINT_CONFIG,
  REALTIME_MAX_RECONNECT_DELAY_MS,
  REALTIME_RECONNECT_DELAYS_MS,
  RealtimeEndpointConfig
} from '../config/realtime-endpoint.config';
import {
  ConnectionState,
  INITIAL_CONNECTION_STATE
} from '../models/connection-state.model';
import { OrderState, isOrderState } from '../models/order-state.model';
import { RealtimeEvents } from '../ports/realtime-events.port';
import { EventSourceFactory } from './event-source.factory';

export interface RealtimeStreamError {
  readonly message: string;
  readonly cause?: unknown;
  readonly occurredAt: string;
  readonly payload?: unknown;
}

/**
 * Mensaje de entrada con el payload original y el estado ya validado.
 * Conservar ambos facilita que un adaptador trabaje con estados o con el
 * evento SSE sin volver a abrir la conexión.
 */
export interface RealtimeClientMessage extends OrderState {
  readonly data: any;
  readonly rawData: unknown;
  readonly type: string;
  readonly origin: string;
  readonly source: MessageEventSource | null;
  readonly ports: readonly MessagePort[];
  readonly receivedAt: string;
}

@Injectable({ providedIn: 'root' })
export class RealtimeClient implements RealtimeEvents, OnDestroy {
  private readonly orderStatesSubject = new ReplaySubject<OrderState>(1);
  private readonly connectionStateSubject =
    new BehaviorSubject<ConnectionState>(INITIAL_CONNECTION_STATE);
  private readonly messagesSubject = new Subject<RealtimeClientMessage>();
  private readonly rawMessagesSubject = new Subject<MessageEvent<unknown>>();
  private readonly errorsSubject = new Subject<RealtimeStreamError>();
  private readonly lastErrorSubject = new BehaviorSubject<string | null>(null);

  private eventSource: EventSource | null = null;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private reconnectAttempt = 0;
  private manuallyDisconnected = false;
  private activeStreamUrl: string | undefined;
  private sessionStatesSubject: ReplaySubject<OrderState> | null = null;
  private detachSourceListeners: (() => void) | null = null;
  private readonly handledEvents = new WeakSet<object>();

  readonly orderStates$: Observable<OrderState> =
    this.orderStatesSubject.asObservable();
  readonly states$: Observable<OrderState> = this.orderStates$;
  readonly orders$: Observable<OrderState> = this.orderStates$;
  readonly events$: Observable<RealtimeClientMessage> =
    this.messagesSubject.asObservable();
  readonly messages$: Observable<RealtimeClientMessage> = this.events$;
  readonly rawMessages$: Observable<MessageEvent<unknown>> =
    this.rawMessagesSubject.asObservable();
  readonly connectionState$: Observable<ConnectionState> =
    this.connectionStateSubject.asObservable();
  readonly connection$: Observable<ConnectionState> = this.connectionState$;
  readonly errors$: Observable<RealtimeStreamError> =
    this.errorsSubject.asObservable();
  readonly lastError$: Observable<string | null> =
    this.lastErrorSubject.asObservable();

  constructor(
    private readonly eventSourceFactory: EventSourceFactory,
    @Optional()
    @Inject(REALTIME_ENDPOINT_CONFIG)
    private readonly endpointConfig: RealtimeEndpointConfig | null = null
  ) {}

  /**
   * Abre el canal y devuelve el stream de la sesión. Si ya existe una
   * conexión activa, reutiliza la misma sesión para evitar conexiones dobles.
   */
  connect(streamUrl?: string): Observable<OrderState> {
    this.manuallyDisconnected = false;
    this.activeStreamUrl = streamUrl;
    this.clearReconnectTimer();
    this.reconnectAttempt = 0;

    if (
      this.eventSource !== null &&
      this.sessionStatesSubject !== null &&
      !this.sessionStatesSubject.isStopped
    ) {
      return this.sessionStatesSubject.asObservable();
    }

    this.completeSession();
    this.sessionStatesSubject = new ReplaySubject<OrderState>(1);
    this.openEventSource(streamUrl);

    return this.sessionStatesSubject.asObservable();
  }

  start(streamUrl?: string): Observable<OrderState> {
    return this.connect(streamUrl);
  }

  open(streamUrl?: string): Observable<OrderState> {
    return this.connect(streamUrl);
  }

  stream(streamUrl?: string): Observable<OrderState> {
    return this.connect(streamUrl);
  }

  reconnect(streamUrl?: string): Observable<OrderState> {
    this.manuallyDisconnected = false;
    this.clearReconnectTimer();
    this.closeEventSource();
    this.completeSession();
    this.reconnectAttempt = 0;
    this.activeStreamUrl = streamUrl ?? this.activeStreamUrl;
    this.sessionStatesSubject = new ReplaySubject<OrderState>(1);
    this.openEventSource(this.activeStreamUrl);

    return this.sessionStatesSubject.asObservable();
  }

  disconnect(): void {
    this.manuallyDisconnected = true;
    this.clearReconnectTimer();
    this.closeEventSource();
    this.setConnectionState('disconnected');
    this.completeSession();
  }

  close(): void {
    this.disconnect();
  }

  stop(): void {
    this.disconnect();
  }

  ngOnDestroy(): void {
    this.disconnect();
  }

  get connectionState(): ConnectionState {
    return this.connectionStateSubject.value;
  }

  get state(): ConnectionState {
    return this.connectionState;
  }

  get isConnected(): boolean {
    return (
      this.connectionState === 'connected' || this.connectionState === 'open'
    );
  }

  getOrderStates(): Observable<OrderState> {
    return this.orderStates$;
  }

  getConnectionState(): Observable<ConnectionState> {
    return this.connectionState$;
  }

  private openEventSource(streamUrl?: string): void {
    this.closeEventSource();
    this.setConnectionState(
      this.reconnectAttempt > 0 ? 'reconnecting' : 'connecting'
    );

    let source: EventSource;

    try {
      source = this.createEventSource(streamUrl);
    } catch (error) {
      this.handleConnectionError(error);
      return;
    }

    this.eventSource = source;
    this.attachSourceListeners(source);
  }

  private createEventSource(streamUrl?: string): EventSource {
    const factory = this.eventSourceFactory;

    if (factory && typeof factory.create === 'function') {
      return factory.create(streamUrl);
    }

    if (factory && typeof factory.createConfigured === 'function') {
      return factory.createConfigured();
    }

    if (factory && typeof factory.createEventSource === 'function') {
      return factory.createEventSource(streamUrl);
    }

    throw new Error('No hay una fábrica disponible para crear EventSource.');
  }

  private attachSourceListeners(source: EventSource): void {
    const messageListener = (event: MessageEvent): void => {
      if (!this.markHandled(event)) {
        return;
      }

      this.handleMessage(event as MessageEvent<unknown>);
    };

    const openListener = (event: Event): void => {
      if (!this.markHandled(event)) {
        return;
      }

      this.handleOpen();
    };

    const errorListener = (event: Event): void => {
      if (!this.markHandled(event)) {
        return;
      }

      this.handleConnectionError(event);
    };

    source.onmessage = messageListener;
    source.onopen = openListener;
    source.onerror = errorListener;

    if (typeof source.addEventListener === 'function') {
      source.addEventListener('message', messageListener as EventListener);
      source.addEventListener('open', openListener);
      source.addEventListener('error', errorListener);
    }

    this.detachSourceListeners = () => {
      if (source.onmessage === messageListener) {
        source.onmessage = null;
      }

      if (source.onopen === openListener) {
        source.onopen = null;
      }

      if (source.onerror === errorListener) {
        source.onerror = null;
      }

      if (typeof source.removeEventListener === 'function') {
        source.removeEventListener(
          'message',
          messageListener as EventListener
        );
        source.removeEventListener('open', openListener);
        source.removeEventListener('error', errorListener);
      }
    };
  }

  private handleOpen(): void {
    this.reconnectAttempt = 0;
    this.lastErrorSubject.next(null);
    this.setConnectionState('connected');
  }

  private handleMessage(event: MessageEvent<unknown>): void {
    this.rawMessagesSubject.next(event);

    let payload: unknown;

    try {
      payload = this.parsePayload(event.data);
    } catch (error) {
      this.reportMalformedPayload(error, event.data);
      return;
    }

    const orderState = this.extractOrderState(payload);

    if (!orderState) {
      this.reportMalformedPayload(
        new Error('El mensaje no contiene un OrderState válido.'),
        event.data
      );
      return;
    }

    this.lastErrorSubject.next(null);
    this.orderStatesSubject.next(orderState);
    this.sessionStatesSubject?.next(orderState);
    this.messagesSubject.next(this.toRealtimeMessage(event, orderState));
  }

  private parsePayload(data: unknown): unknown {
    if (typeof data !== 'string') {
      return data;
    }

    const content = data.trim();

    if (!content) {
      throw new Error('El payload SSE está vacío.');
    }

    return JSON.parse(content) as unknown;
  }

  private extractOrderState(payload: unknown): OrderState | null {
    if (isOrderState(payload)) {
      return payload;
    }

    if (typeof payload !== 'object' || payload === null) {
      return null;
    }

    const envelope = payload as Record<string, unknown>;
    const candidateKeys = ['data', 'payload', 'orderState', 'state', 'order'];

    for (const key of candidateKeys) {
      const candidate = envelope[key];

      if (isOrderState(candidate)) {
        return candidate;
      }
    }

    return null;
  }

  private toRealtimeMessage(
    event: MessageEvent<unknown>,
    orderState: OrderState
  ): RealtimeClientMessage {
    return {
      ...orderState,
      data: event.data,
      rawData: event.data,
      type: typeof event.type === 'string' ? event.type : 'message',
      origin: typeof event.origin === 'string' ? event.origin : '',
      source: event.source ?? null,
      ports: Array.isArray(event.ports) ? event.ports : [],
      receivedAt: new Date().toISOString()
    };
  }

  private reportMalformedPayload(cause: unknown, payload: unknown): void {
    const error: RealtimeStreamError = {
      message: 'Se descartó un mensaje SSE con un payload inválido.',
      cause,
      occurredAt: new Date().toISOString(),
      payload
    };

    this.errorsSubject.next(error);
    this.lastErrorSubject.next(error.message);
    console.warn('[RealtimeClient] Payload SSE descartado.', cause);
  }

  private handleConnectionError(cause: unknown): void {
    this.closeEventSource();

    if (this.manuallyDisconnected) {
      return;
    }

    const error: RealtimeStreamError = {
      message: 'No fue posible mantener la conexión con el canal de órdenes.',
      cause,
      occurredAt: new Date().toISOString()
    };

    this.errorsSubject.next(error);
    this.lastErrorSubject.next(error.message);
    this.setConnectionState('error');
    this.scheduleReconnect();

    console.error('[RealtimeClient] Error en el canal SSE.', cause);
  }

  private scheduleReconnect(): void {
    if (this.reconnectTimer !== null || this.manuallyDisconnected) {
      return;
    }

    const delay = this.resolveReconnectDelay();

    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;

      if (this.manuallyDisconnected) {
        return;
      }

      this.setConnectionState('reconnecting');
      this.openEventSource(this.activeStreamUrl);
    }, delay);
  }

  private resolveReconnectDelay(): number {
    const configuredDelays = this.endpointConfig?.reconnectDelaysMs;
    const delays =
      configuredDelays && configuredDelays.length > 0
        ? configuredDelays
        : REALTIME_RECONNECT_DELAYS_MS;
    const index = Math.min(this.reconnectAttempt, delays.length - 1);
    const candidate = delays[index] ?? REALTIME_MAX_RECONNECT_DELAY_MS;
    const configuredMaximum = this.endpointConfig?.maxReconnectDelayMs;
    const maximum =
      typeof configuredMaximum === 'number' && configuredMaximum >= 0
        ? configuredMaximum
        : REALTIME_MAX_RECONNECT_DELAY_MS;

    this.reconnectAttempt += 1;

    const safeCandidate = Number.isFinite(candidate)
      ? Math.max(0, candidate)
      : REALTIME_MAX_RECONNECT_DELAY_MS;

    return Math.min(safeCandidate, maximum);
  }

  private setConnectionState(state: ConnectionState): void {
    if (this.connectionStateSubject.value !== state) {
      this.connectionStateSubject.next(state);
    }
  }

  private closeEventSource(): void {
    const detach = this.detachSourceListeners;
    this.detachSourceListeners = null;

    if (detach) {
      try {
        detach();
      } catch {
        // El cierre debe continuar aunque un mock no implemente removeEventListener.
      }
    }

    const source = this.eventSource;
    this.eventSource = null;

    if (!source) {
      return;
    }

    try {
      source.close();
    } catch {
      // La referencia local se libera aunque el navegador ya haya cerrado el canal.
    }
  }

  private clearReconnectTimer(): void {
    if (this.reconnectTimer !== null) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
  }

  private completeSession(): void {
    const session = this.sessionStatesSubject;
    this.sessionStatesSubject = null;

    if (session && !session.isStopped) {
      session.complete();
    }
  }

  private markHandled(event: Event): boolean {
    if (typeof event !== 'object' || event === null) {
      return true;
    }

    if (this.handledEvents.has(event)) {
      return false;
    }

    this.handledEvents.add(event);
    return true;
  }
}

export default RealtimeClient;

// === ARCHIVO: client/src/app/domain/core/realtime/realtime-events.adapter.ts ===
import { Inject, Injectable, OnDestroy, Optional } from '@angular/core';
import {
  BehaviorSubject,
  Observable,
  Subject,
  Subscription,
  distinctUntilChanged,
  filter,
  isObservable,
  map
} from 'rxjs';

import {
  ConnectionState,
  isConnectionActive
} from '../models/connection-state.model';
import {
  OrderState,
  isOrderState
} from '../models/order-state.model';
import type {
  RealtimeEventsPort,
  RealtimeOrderEvent
} from '../ports/realtime-events.port';
import { RealtimeClient } from './realtime-client';

/**
 * Superficie estructural que necesita el adaptador. Se mantiene deliberadamente
 * pequeña para que las pruebas puedan sustituir RealtimeClient por un doble.
 */
export interface RealtimeClientLike {
  readonly messages$?: Observable<unknown>;
  readonly events$?: Observable<unknown>;
  readonly orderStates$?: Observable<unknown>;
  readonly states$?: Observable<unknown>;
  readonly data$?: Observable<unknown>;
  readonly connectionState$?: Observable<unknown>;
  readonly connection$?: Observable<unknown>;
  readonly status$?: Observable<unknown>;
  readonly errors$?: Observable<unknown>;
  connect?(): unknown;
  start?(): unknown;
  open?(): unknown;
  disconnect?(): unknown;
  stop?(): unknown;
  close?(): unknown;
}

export type RealtimeEventsAdapterPort = RealtimeEventsPort;

/**
 * Traduce los mensajes del cliente SSE a eventos del dominio. El EventSource,
 * sus temporizadores y los detalles de reconexión permanecen encapsulados en
 * RealtimeClient.
 */
@Injectable({ providedIn: 'root' })
export class RealtimeEventsAdapter implements OnDestroy {
  private readonly client: RealtimeClientLike | null;
  private readonly clientSubscriptions = new Subscription();
  private readonly boundMessageStreams = new Set<Observable<unknown>>();
  private readonly boundConnectionStreams = new Set<Observable<unknown>>();

  private readonly eventsSubject = new Subject<RealtimeOrderEvent>();
  private readonly connectionStateSubject =
    new BehaviorSubject<ConnectionState>('connecting');
  private readonly errorsSubject = new Subject<string>();

  private connectionRequested = false;

  readonly events$: Observable<RealtimeOrderEvent> =
    this.eventsSubject.asObservable();
  readonly orderEvents$: Observable<RealtimeOrderEvent> = this.events$;
  readonly realtimeEvents$: Observable<RealtimeOrderEvent> = this.events$;

  readonly orderStates$: Observable<OrderState> = this.events$.pipe(
    map((event) => this.extractOrderState(event)),
    filter((state): state is OrderState => state !== null)
  );
  readonly states$: Observable<OrderState> = this.orderStates$;

  readonly connectionState$: Observable<ConnectionState> =
    this.connectionStateSubject.asObservable();
  readonly connection$: Observable<ConnectionState> = this.connectionState$;
  readonly status$: Observable<ConnectionState> = this.connectionState$;
  readonly connectionStatus$: Observable<ConnectionState> =
    this.connectionState$;

  readonly connected$: Observable<boolean> = this.connectionState$.pipe(
    map((state) => isConnectionActive(state)),
    distinctUntilChanged()
  );

  readonly errors$: Observable<string> = this.errorsSubject.asObservable();
  readonly error$: Observable<string> = this.errors$;

  constructor(
    @Optional()
    @Inject(RealtimeClient)
    realtimeClient: RealtimeClientLike | null = null
  ) {
    this.client = realtimeClient;
    this.ensureClientBridge();
  }

  connect(): void {
    this.ensureClientBridge();

    if (this.connectionRequested) {
      return;
    }

    this.connectionRequested = true;
    this.connectionStateSubject.next('connecting');

    const result = this.invokeClient([
      'connect',
      'start',
      'open',
      'subscribe',
      'listen'
    ]);

    if (isObservable(result)) {
      this.bindMessageStream(result);
    }

    this.ensureClientBridge();
  }

  start(): void {
    this.connect();
  }

  startListening(): void {
    this.connect();
  }

  open(): void {
    this.connect();
  }

  disconnect(): void {
    this.connectionRequested = false;
    this.invokeClient([
      'disconnect',
      'stop',
      'close',
      'unsubscribe'
    ]);
    this.connectionStateSubject.next('disconnected');
  }

  stop(): void {
    this.disconnect();
  }

  close(): void {
    this.disconnect();
  }

  ngOnDestroy(): void {
    this.invokeClient(['disconnect', 'stop', 'close']);
    this.clientSubscriptions.unsubscribe();
    this.boundMessageStreams.clear();
    this.boundConnectionStreams.clear();
    this.eventsSubject.complete();
    this.connectionStateSubject.complete();
    this.errorsSubject.complete();
  }

  private ensureClientBridge(): void {
    if (!this.client) {
      this.connectionStateSubject.next('disconnected');
      return;
    }

    const messages = this.resolveObservable(this.client, [
      'messages$',
      'events$',
      'orderStates$',
      'orders$',
      'states$',
      'data$',
      'stream$',
      'onMessage$'
    ]);

    if (messages) {
      this.bindMessageStream(messages);
    }

    const connection = this.resolveObservable(this.client, [
      'connectionState$',
      'connection$',
      'connectionStatus$',
      'status$',
      'state$',
      'getConnectionState'
    ]);

    if (connection) {
      this.bindConnectionStream(connection);
    }

    const errors = this.resolveObservable(this.client, [
      'errors$',
      'error$'
    ]);

    if (errors && !this.boundConnectionStreams.has(errors)) {
      this.boundConnectionStreams.add(errors);
      this.clientSubscriptions.add(
        errors.subscribe({
          next: (error) => this.publishError('El cliente realtime reportó un error', error),
          error: (error) => this.publishError('Falló el canal de errores realtime', error)
        })
      );
    }
  }

  private bindMessageStream(stream: Observable<unknown>): void {
    if (this.boundMessageStreams.has(stream)) {
      return;
    }

    this.boundMessageStreams.add(stream);
    this.clientSubscriptions.add(
      stream.subscribe({
        next: (message) => this.handleClientMessage(message),
        error: (error) => this.publishError('Se interrumpió el stream de órdenes', error)
      })
    );
  }

  private bindConnectionStream(stream: Observable<unknown>): void {
    if (this.boundConnectionStreams.has(stream)) {
      return;
    }

    this.boundConnectionStreams.add(stream);
    this.clientSubscriptions.add(
      stream.subscribe({
        next: (state) => {
          const normalized = this.normalizeConnectionState(state);

          if (normalized) {
            this.connectionStateSubject.next(normalized);
          }
        },
        error: (error) => this.publishError('Falló el estado de conexión realtime', error)
      })
    );
  }

  private handleClientMessage(message: unknown): void {
    const order = this.extractOrderState(message);

    if (!order) {
      this.reportMalformedMessage(message);
      return;
    }

    this.eventsSubject.next(this.createRealtimeOrderEvent(order, message));
  }

  private createRealtimeOrderEvent(
    order: OrderState,
    rawMessage: unknown
  ): RealtimeOrderEvent {
    const rawRecord = this.asRecord(rawMessage);
    const eventId =
      this.readString(rawRecord, 'eventId') ?? order.lastEventId;
    const occurredAt =
      this.readString(rawRecord, 'occurredAt') ?? order.updatedAt;
    const receivedAt =
      this.readString(rawRecord, 'receivedAt') ?? new Date().toISOString();

    const event = {
      eventId,
      orderId: order.orderId,
      status: order.status,
      version: order.version,
      occurredAt,
      payload: order
    };

    // Los alias no enumerables permiten que los consumidores trabajen con la
    // forma de evento o directamente con el estado sin duplicar datos.
    Object.defineProperties(event, {
      order: { value: order, enumerable: false },
      orderState: { value: order, enumerable: false },
      state: { value: order, enumerable: false },
      data: { value: order, enumerable: false },
      updatedAt: { value: order.updatedAt, enumerable: false },
      lastEventId: { value: order.lastEventId, enumerable: false },
      receivedAt: { value: receivedAt, enumerable: false },
      type: { value: 'ORDER_STATE_CHANGED', enumerable: false },
      raw: { value: rawMessage, enumerable: false }
    });

    return event as unknown as RealtimeOrderEvent;
  }

  private extractOrderState(
    value: unknown,
    depth = 0
  ): OrderState | null {
    if (depth > 6 || value === null || value === undefined) {
      return null;
    }

    if (typeof value === 'string') {
      const candidate = value.trim();

      if (!candidate) {
        return null;
      }

      return this.extractOrderState(this.parseJson(candidate), depth + 1);
    }

    if (isOrderState(value)) {
      return value;
    }

    if (typeof value !== 'object') {
      return null;
    }

    const record = value as Record<string, unknown>;
    const nestedKeys = [
      'order',
      'orderState',
      'state',
      'payload',
      'data',
      'event',
      'value',
      'message'
    ];

    for (const key of nestedKeys) {
      if (!(key in record)) {
        continue;
      }

      const nested = this.extractOrderState(record[key], depth + 1);

      if (nested) {
        return nested;
      }
    }

    return null;
  }

  private normalizeConnectionState(
    value: unknown,
    depth = 0
  ): ConnectionState | null {
    if (typeof value === 'string') {
      return this.connectionStateFromName(value);
    }

    if (typeof value === 'number') {
      if (value === 0) {
        return 'connecting';
      }

      if (value === 1) {
        return 'connected';
      }

      return 'disconnected';
    }

    if (typeof value !== 'object' || value === null || depth > 2) {
      return null;
    }

    const record = value as Record<string, unknown>;

    for (const key of ['connectionState', 'state', 'status', 'type']) {
      if (key in record) {
        const nested = this.normalizeConnectionState(record[key], depth + 1);

        if (nested) {
          return nested;
        }
      }
    }

    return null;
  }

  private connectionStateFromName(value: string): ConnectionState | null {
    const normalized = value.trim().toLowerCase();

    switch (normalized) {
      case 'idle':
        return 'idle';
      case 'connecting':
      case 'opening':
        return 'connecting';
      case 'connected':
      case 'online':
      case 'active':
        return 'connected';
      case 'open':
        return 'open';
      case 'reconnecting':
      case 'retrying':
        return 'reconnecting';
      case 'disconnected':
      case 'offline':
      case 'close':
        return 'disconnected';
      case 'closed':
        return 'closed';
      case 'error':
      case 'failed':
      case 'failure':
        return 'error';
      default:
        return null;
    }
  }

  private resolveObservable(
    target: object,
    keys: readonly string[]
  ): Observable<unknown> | null {
    const record = target as Record<string, unknown>;

    for (const key of keys) {
      let candidate: unknown;

      try {
        candidate = record[key];
      } catch {
        continue;
      }

      if (isObservable(candidate)) {
        return candidate;
      }

      if (typeof candidate === 'function') {
        try {
          const result = (candidate as () => unknown).call(target);

          if (isObservable(result)) {
            return result;
          }
        } catch {
          continue;
        }
      }
    }

    return null;
  }

  private invokeClient(methodNames: readonly string[]): unknown {
    if (!this.client) {
      return undefined;
    }

    const record = this.client as unknown as Record<string, unknown>;

    for (const methodName of methodNames) {
      const candidate = record[methodName];

      if (typeof candidate !== 'function') {
        continue;
      }

      try {
        return (candidate as () => unknown).call(this.client);
      } catch (error) {
        this.publishError(
          `No fue posible ejecutar ${methodName} en el cliente realtime`,
          error
        );
        return undefined;
      }
    }

    return undefined;
  }

  private reportMalformedMessage(message: unknown): void {
    const detail = 'Se descartó un mensaje SSE que no contiene un OrderState válido.';
    this.errorsSubject.next(detail);
    console.warn(`[RealtimeEventsAdapter] ${detail}`, message);
  }

  private publishError(context: string, error: unknown): void {
    const detail = error instanceof Error ? error.message : String(error);
    const message = `${context}: ${detail}`;
    this.errorsSubject.next(message);
    this.connectionStateSubject.next('error');
    console.warn(`[RealtimeEventsAdapter] ${message}`, error);
  }

  private parseJson(value: string): unknown {
    try {
      return JSON.parse(value) as unknown;
    } catch {
      return undefined;
    }
  }

  private asRecord(value: unknown): Record<string, unknown> {
    return typeof value === 'object' && value !== null
      ? (value as Record<string, unknown>)
      : {};
  }

  private readString(
    record: Record<string, unknown>,
    key: string
  ): string | null {
    const value = record[key];
    return typeof value === 'string' && value.length > 0 ? value : null;
  }
}

// === ARCHIVO: client/src/app/domain/core/state/orders-live.service.ts ===
import {
  Inject,
  Injectable,
  Injector,
  Optional
} from '@angular/core';
import {
  BehaviorSubject,
  Observable,
  Subject,
  Subscription,
  combineLatest,
  filter,
  isObservable,
  map,
  shareReplay
} from 'rxjs';

import {
  ConnectionState
} from '../models/connection-state.model';
import {
  OrderState,
  isOrderState
} from '../models/order-state.model';
import {
  OrderLiveViewModel,
  OrderViewModel,
  createOrderViewModel
} from '../models/order-view-model.model';
import * as realtimeEventsPortModule from '../ports/realtime-events.port';
import { RealtimeEventsAdapter } from '../realtime/realtime-events.adapter';

/**
 * Contrato estructural mínimo que necesita el servicio. El adaptador real y los
 * dobles de prueba pueden satisfacerlo sin acoplar el servicio a EventSource.
 */
export interface OrdersLiveRealtimeSource {
  readonly events$?: Observable<unknown>;
  readonly orderEvents$?: Observable<unknown>;
  readonly realtimeEvents$?: Observable<unknown>;
  readonly orderStates$?: Observable<unknown>;
  readonly orders$?: Observable<unknown>;
  readonly states$?: Observable<unknown>;
  readonly connectionState$?: Observable<unknown>;
  readonly connection$?: Observable<unknown>;
  readonly connectionStatus$?: Observable<unknown>;
  readonly status$?: Observable<unknown>;
  readonly errors$?: Observable<unknown>;
  readonly error$?: Observable<unknown>;
  connect?(): unknown;
  start?(): unknown;
  open?(): unknown;
  subscribe?(): unknown;
  listen?(): unknown;
  disconnect?(): unknown;
  stop?(): unknown;
  close?(): unknown;
}

/**
 * Mantiene el último estado válido de cada orden. Las reglas de versionado y de
 * conservación del último estado conocido viven aquí, fuera de la vista.
 * La liberación de suscripciones se delega en disconnect(), que el componente
 * dueño invoca al destruirse.
 */
@Injectable({ providedIn: 'root' })
export class OrdersLiveService {
  private readonly realtimeEvents: OrdersLiveRealtimeSource | null;
  private realtimeSubscriptions = new Subscription();
  private readonly boundEventStreams = new Set<Observable<unknown>>();
  private readonly boundConnectionStreams = new Set<Observable<unknown>>();
  private readonly boundErrorStreams = new Set<Observable<unknown>>();

  private readonly ordersById = new Map<string, OrderState>();
  private readonly ordersSubject = new BehaviorSubject<OrderViewModel[]>([]);
  private readonly connectionStateSubject =
    new BehaviorSubject<ConnectionState>('connecting');
  private readonly errorMessageSubject =
    new BehaviorSubject<string | null>(null);
  private readonly dataErrorsSubject = new Subject<string>();

  private currentConnectionState: ConnectionState = 'connecting';
  private currentErrorMessage: string | null = null;
  private started = false;

  readonly orders$: Observable<OrderViewModel[]> =
    this.ordersSubject.asObservable();
  readonly orders: Observable<OrderViewModel[]> = this.orders$;
  readonly orderViewModels$: Observable<OrderViewModel[]> = this.orders$;
  readonly viewModels$: Observable<OrderViewModel[]> = this.orders$;

  readonly orderStates$: Observable<OrderState[]> = this.orders$.pipe(
    map((orders) =>
      orders
        .map((viewModel) => viewModel.order)
        .filter((order): order is OrderState => order !== null)
    )
  );

  readonly connectionState$: Observable<ConnectionState> =
    this.connectionStateSubject.asObservable();
  readonly connection$: Observable<ConnectionState> = this.connectionState$;
  readonly connectionStatus$: Observable<ConnectionState> =
    this.connectionState$;
  readonly status$: Observable<ConnectionState> = this.connectionState$;

  readonly errorMessage$: Observable<string | null> =
    this.errorMessageSubject.asObservable();
  readonly lastError$: Observable<string | null> = this.errorMessage$;
  readonly errors$: Observable<string> = this.errorMessage$.pipe(
    filter((message): message is string => message !== null)
  );
  readonly dataErrors$: Observable<string> =
    this.dataErrorsSubject.asObservable();

  readonly order$: Observable<OrderState | null> = this.orders$.pipe(
    map((orders) => orders[0]?.order ?? null)
  );

  readonly viewModel$: Observable<OrderLiveViewModel> = combineLatest([
    this.orders$,
    this.connectionState$,
    this.errorMessage$
  ]).pipe(
    map(([orders, connectionState, errorMessage]) =>
      createOrderViewModel(
        orders[0]?.order ?? null,
        connectionState,
        errorMessage
      )
    ),
    shareReplay({ bufferSize: 1, refCount: true })
  );
  readonly viewState$: Observable<OrderLiveViewModel> = this.viewModel$;
  readonly state$: Observable<OrderLiveViewModel> = this.viewModel$;

  constructor(
    @Optional()
    @Inject(RealtimeEventsAdapter)
    realtimeEvents: OrdersLiveRealtimeSource | null = null,
    @Optional()
    private readonly injector: Injector | null = null
  ) {
    this.realtimeEvents =
      this.resolveRealtimePort() ?? realtimeEvents;

    if (this.realtimeEvents) {
      this.bindRealtimeSource();
    }
  }

  start(): void {
    if (this.started) {
      return;
    }

    this.started = true;
    this.bindRealtimeSource();

    if (!this.realtimeEvents) {
      this.updateConnectionState('disconnected');
      return;
    }

    const result = this.invokeRealtimeSource([
      'connect',
      'start',
      'open',
      'subscribe',
      'listen'
    ]);

    if (isObservable(result)) {
      this.bindEventStream(result);
    }
  }

  connect(): void {
    this.start();
  }

  startListening(): void {
    this.start();
  }

  listen(): void {
    this.start();
  }

  subscribe(): void {
    this.start();
  }

  disconnect(): void {
    this.started = false;
    this.invokeRealtimeSource([
      'disconnect',
      'stop',
      'close',
      'unsubscribe'
    ]);
    this.unbindRealtimeSource();
    this.updateConnectionState('disconnected');
  }

  stop(): void {
    this.disconnect();
  }

  close(): void {
    this.disconnect();
  }

  restart(): void {
    this.disconnect();
    this.start();
  }

  isStarted(): boolean {
    return this.started;
  }

  applyOrderEvent(event: unknown): boolean {
    const order = this.extractOrderState(event);

    if (!order) {
      this.reportMalformedEvent(event);
      return false;
    }

    return this.applyOrderState(order);
  }

  processEvent(event: unknown): boolean {
    return this.applyOrderEvent(event);
  }

  handleEvent(event: unknown): boolean {
    return this.applyOrderEvent(event);
  }

  applyOrderState(order: OrderState): boolean {
    if (!isOrderState(order)) {
      return false;
    }

    const current = this.ordersById.get(order.orderId);

    if (current && order.version <= current.version) {
      return false;
    }

    this.ordersById.set(order.orderId, order);
    this.publishOrderViewModels();
    return true;
  }

  getOrder(orderId: string): OrderState | null {
    return this.ordersById.get(orderId) ?? null;
  }

  getOrdersSnapshot(): OrderViewModel[] {
    return this.ordersSubject.value.slice();
  }

  getOrderStatesSnapshot(): OrderState[] {
    return Array.from(this.ordersById.values());
  }

  getConnectionStateSnapshot(): ConnectionState {
    return this.currentConnectionState;
  }

  private resolveRealtimePort(): OrdersLiveRealtimeSource | null {
    if (!this.injector) {
      return null;
    }

    const exportedTokens =
      realtimeEventsPortModule as unknown as Record<string, unknown>;
    const tokenNames = [
      'REALTIME_EVENTS_PORT',
      'REALTIME_EVENTS',
      'RealtimeEventsPort',
      'RealtimeEvents',
      'REALTIME_EVENTS_ADAPTER',
      'realtimeEventsPort'
    ];

    for (const tokenName of tokenNames) {
      const token = exportedTokens[tokenName];

      if (token === undefined || token === null) {
        continue;
      }

      const resolved = this.tryResolvePort(token);

      if (resolved) {
        return resolved;
      }
    }

    for (const token of Object.values(exportedTokens)) {
      if (
        typeof token !== 'object' &&
        typeof token !== 'function' &&
        typeof token !== 'string'
      ) {
        continue;
      }

      const resolved = this.tryResolvePort(token);

      if (resolved) {
        return resolved;
      }
    }

    return null;
  }

  private tryResolvePort(token: unknown): OrdersLiveRealtimeSource | null {
    if (!this.injector) {
      return null;
    }

    try {
      const resolved: unknown = this.injector.get(token as any, null);
      return this.isRealtimeSource(resolved) ? resolved : null;
    } catch {
      return null;
    }
  }

  private isRealtimeSource(
    value: unknown
  ): value is OrdersLiveRealtimeSource {
    if (typeof value !== 'object' || value === null) {
      return false;
    }

    const record = value as Record<string, unknown>;
    const sourceMembers = [
      'events$',
      'orderEvents$',
      'realtimeEvents$',
      'orderStates$',
      'orders$',
      'states$',
      'connectionState$',
      'connection$',
      'connect',
      'start'
    ];

    return sourceMembers.some((member) => member in record);
  }

  private bindRealtimeSource(): void {
    const source = this.realtimeEvents;

    if (!source) {
      return;
    }

    const events = this.resolveObservable(source, [
      'events$',
      'orderEvents$',
      'realtimeEvents$',
      'orderStates$',
      'orders$',
      'states$',
      'getEvents',
      'getOrderStates'
    ]);

    if (events) {
      this.bindEventStream(events);
    }

    const connection = this.resolveObservable(source, [
      'connectionState$',
      'connection$',
      'connectionStatus$',
      'status$',
      'getConnectionState'
    ]);

    if (connection) {
      this.bindConnectionStream(connection);
    }

    const errors = this.resolveObservable(source, ['errors$', 'error$']);

    if (errors) {
      this.bindErrorStream(errors);
    }
  }

  private bindEventStream(stream: Observable<unknown>): void {
    if (this.boundEventStreams.has(stream)) {
      return;
    }

    this.boundEventStreams.add(stream);
    this.realtimeSubscriptions.add(
      stream.subscribe({
        next: (event) => this.handleRealtimeEmission(event),
        error: (error) => this.handleRealtimeError(error)
      })
    );
  }

  private bindConnectionStream(stream: Observable<unknown>): void {
    if (this.boundConnectionStreams.has(stream)) {
      return;
    }

    this.boundConnectionStreams.add(stream);
    this.realtimeSubscriptions.add(
      stream.subscribe({
        next: (state) => this.updateConnectionState(state),
        error: (error) => this.handleRealtimeError(error)
      })
    );
  }

  private bindErrorStream(stream: Observable<unknown>): void {
    if (this.boundErrorStreams.has(stream)) {
      return;
    }

    this.boundErrorStreams.add(stream);
    this.realtimeSubscriptions.add(
      stream.subscribe({
        next: (error) => {
          if (typeof error === 'string') {
            this.dataErrorsSubject.next(error);
            return;
          }

          const detail =
            error instanceof Error ? error.message : String(error);
          this.dataErrorsSubject.next(detail);
        },
        error: (error) => this.handleRealtimeError(error)
      })
    );
  }

  private unbindRealtimeSource(): void {
    this.realtimeSubscriptions.unsubscribe();
    this.realtimeSubscriptions = new Subscription();
    this.boundEventStreams.clear();
    this.boundConnectionStreams.clear();
    this.boundErrorStreams.clear();
  }

  private handleRealtimeEmission(emission: unknown): void {
    if (Array.isArray(emission)) {
      for (const event of emission) {
        this.applyOrderEvent(event);
      }
      return;
    }

    this.applyOrderEvent(emission);
  }

  private extractOrderState(
    value: unknown,
    depth = 0
  ): OrderState | null {
    if (depth > 6 || value === null || value === undefined) {
      return null;
    }

    if (typeof value === 'string') {
      const candidate = value.trim();

      if (!candidate) {
        return null;
      }

      return this.extractOrderState(this.parseJson(candidate), depth + 1);
    }

    if (isOrderState(value)) {
      return value;
    }

    if (typeof value !== 'object') {
      return null;
    }

    const record = value as Record<string, unknown>;
    const nestedKeys = [
      'order',
      'orderState',
      'state',
      'payload',
      'data',
      'event',
      'value',
      'message'
    ];

    for (const key of nestedKeys) {
      if (!(key in record)) {
        continue;
      }

      const nested = this.extractOrderState(record[key], depth + 1);

      if (nested) {
        return nested;
      }
    }

    return null;
  }

  private updateConnectionState(value: unknown): void {
    const nextState = this.normalizeConnectionState(value);

    if (!nextState) {
      return;
    }

    this.currentConnectionState = nextState;
    this.connectionStateSubject.next(nextState);

    if (nextState === 'connected' || nextState === 'open') {
      this.currentErrorMessage = null;
    } else if (
      nextState === 'disconnected' ||
      nextState === 'closed'
    ) {
      this.currentErrorMessage =
        'Se perdió la conexión con el canal de órdenes. Conservamos visible el último estado conocido.';
    } else if (nextState === 'error') {
      this.currentErrorMessage =
        'No fue posible recibir actualizaciones del canal de órdenes. Conservamos el último estado conocido.';
    } else if (nextState === 'reconnecting') {
      this.currentErrorMessage =
        'Reconectando con el canal de órdenes. El último estado conocido sigue visible.';
    } else {
      this.currentErrorMessage = null;
    }

    this.errorMessageSubject.next(this.currentErrorMessage);
    this.publishOrderViewModels();
  }

  private normalizeConnectionState(
    value: unknown,
    depth = 0
  ): ConnectionState | null {
    if (typeof value === 'string') {
      return this.connectionStateFromName(value);
    }

    if (typeof value === 'number') {
      if (value === 0) {
        return 'connecting';
      }

      if (value === 1) {
        return 'connected';
      }

      return 'disconnected';
    }

    if (typeof value !== 'object' || value === null || depth > 2) {
      return null;
    }

    const record = value as Record<string, unknown>;

    for (const key of ['connectionState', 'state', 'status', 'type']) {
      if (!(key in record)) {
        continue;
      }

      const nested = this.normalizeConnectionState(record[key], depth + 1);

      if (nested) {
        return nested;
      }
    }

    return null;
  }

  private connectionStateFromName(value: string): ConnectionState | null {
    const normalized = value.trim().toLowerCase();

    switch (normalized) {
      case 'idle':
        return 'idle';
      case 'connecting':
      case 'opening':
        return 'connecting';
      case 'connected':
      case 'online':
      case 'active':
        return 'connected';
      case 'open':
        return 'open';
      case 'reconnecting':
      case 'retrying':
        return 'reconnecting';
      case 'disconnected':
      case 'offline':
      case 'close':
        return 'disconnected';
      case 'closed':
        return 'closed';
      case 'error':
      case 'failed':
      case 'failure':
        return 'error';
      default:
        return null;
    }
  }

  private publishOrderViewModels(): void {
    const viewModels = Array.from(this.ordersById.values()).map((order) =>
      createOrderViewModel(
        order,
        this.currentConnectionState,
        this.currentErrorMessage
      )
    );

    this.ordersSubject.next(viewModels);
  }

  private handleRealtimeError(error: unknown): void {
    const detail = error instanceof Error ? error.message : String(error);
    this.currentConnectionState = 'error';
    this.currentErrorMessage =
      `No fue posible recibir actualizaciones del canal de órdenes: ${detail}`;
    this.connectionStateSubject.next('error');
    this.errorMessageSubject.next(this.currentErrorMessage);
    this.dataErrorsSubject.next(this.currentErrorMessage);
    this.publishOrderViewModels();
    console.warn(`[OrdersLiveService] ${this.currentErrorMessage}`, error);
  }

  private reportMalformedEvent(event: unknown): void {
    const message =
      'Se descartó un evento realtime sin un estado de orden válido.';
    this.dataErrorsSubject.next(message);
    console.warn(`[OrdersLiveService] ${message}`, event);
  }

  private resolveObservable(
    target: object,
    keys: readonly string[]
  ): Observable<unknown> | null {
    const record = target as Record<string, unknown>;

    for (const key of keys) {
      let candidate: unknown;

      try {
        candidate = record[key];
      } catch {
        continue;
      }

      if (isObservable(candidate)) {
        return candidate;
      }

      if (typeof candidate === 'function') {
        try {
          const result = (candidate as () => unknown).call(target);

          if (isObservable(result)) {
            return result;
          }
        } catch {
          continue;
        }
      }
    }

    return null;
  }

  private invokeRealtimeSource(
    methodNames: readonly string[]
  ): unknown {
    if (!this.realtimeEvents) {
      return undefined;
    }

    const record =
      this.realtimeEvents as unknown as Record<string, unknown>;

    for (const methodName of methodNames) {
      const candidate = record[methodName];

      if (typeof candidate !== 'function') {
        continue;
      }

      try {
        return (candidate as () => unknown).call(this.realtimeEvents);
      } catch (error) {
        this.handleRealtimeError(error);
        return undefined;
      }
    }

    return undefined;
  }

  private parseJson(value: string): unknown {
    try {
      return JSON.parse(value) as unknown;
    } catch {
      return undefined;
    }
  }
}

// === ARCHIVO: client/src/app/features/orders-live/order-live-view.adapter.ts ===
import {
  Inject,
  Injectable,
  OnDestroy,
  Optional,
  computed,
  signal
} from '@angular/core';
import {
  Observable,
  Subscription,
  combineLatest,
  distinctUntilChanged,
  filter,
  isObservable,
  map,
  of,
  shareReplay
} from 'rxjs';

import {
  ConnectionState,
  connectionStateLabel,
  isConnectionUnavailable as isUnavailableConnectionState
} from '../../domain/core/models/connection-state.model';
import {
  OrderState,
  isTerminalOrderStatus,
  orderStatusLabel
} from '../../domain/core/models/order-state.model';
import {
  OrderLiveViewModel,
  OrderViewModel,
  createOrderViewModel
} from '../../domain/core/models/order-view-model.model';
import type { OrderLiveViewPort } from '../../domain/core/ports/order-live-view.port';
import { OrdersLiveService } from '../../domain/core/state/orders-live.service';

/**
 * Puerto de presentación: expone observables para la plantilla y Signals para
 * consumidores que prefieran leer el estado sin suscribirse manualmente.
 */
export interface OrderLiveViewServiceSource {
  readonly orders$?: Observable<OrderViewModel[]>;
  readonly orders?: Observable<OrderViewModel[]>;
  readonly orderViewModels$?: Observable<OrderViewModel[]>;
  readonly viewModels$?: Observable<OrderViewModel[]>;
  readonly connectionState$?: Observable<ConnectionState>;
  readonly connection$?: Observable<ConnectionState>;
  readonly connectionStatus$?: Observable<ConnectionState>;
  readonly status$?: Observable<ConnectionState>;
  readonly viewModel$?: Observable<OrderLiveViewModel>;
  readonly viewState$?: Observable<OrderLiveViewModel>;
  readonly errorMessage$?: Observable<string | null>;
  readonly lastError$?: Observable<string | null>;
  readonly error$?: Observable<string | null>;
  connect?(): unknown;
  start?(): unknown;
  listen?(): unknown;
  subscribe?(): unknown;
  disconnect?(): unknown;
  stop?(): unknown;
  close?(): unknown;
}

export type OrderLiveViewAdapterPort = OrderLiveViewPort;

/**
 * Adaptador de presentación. No decide si una transición o versión es válida:
 * únicamente organiza el estado publicado por OrdersLiveService.
 */
@Injectable({ providedIn: 'root' })
export class OrderLiveViewAdapter implements OnDestroy {
  private readonly liveService: OrderLiveViewServiceSource | null;
  private readonly viewSubscriptions = new Subscription();

  private readonly ordersStateSignal = signal<OrderViewModel[]>([]);
  private readonly connectionStateSignal =
    signal<ConnectionState>('connecting');
  private readonly errorMessageSignal = signal<string | null>(null);

  private latestConnectionState: ConnectionState = 'connecting';
  private latestErrorMessage: string | null = null;

  readonly orders$: Observable<OrderViewModel[]>;
  readonly orders: Observable<OrderViewModel[]>;
  readonly orderViewModels$: Observable<OrderViewModel[]>;
  readonly viewModels$: Observable<OrderViewModel[]>;

  readonly connectionState$: Observable<ConnectionState>;
  readonly connection$: Observable<ConnectionState>;
  readonly connectionStatus$: Observable<ConnectionState>;
  readonly status$: Observable<ConnectionState>;

  readonly errorMessage$: Observable<string | null>;
  readonly lastError$: Observable<string | null>;
  readonly errors$: Observable<string>;

  readonly order$: Observable<OrderState | null>;
  readonly viewModel$: Observable<OrderLiveViewModel>;
  readonly viewState$: Observable<OrderLiveViewModel>;
  readonly state$: Observable<OrderLiveViewModel>;

  readonly ordersSignal = this.ordersStateSignal.asReadonly();
  readonly ordersState = this.ordersSignal;
  readonly connectionState = this.connectionStateSignal.asReadonly();
  readonly connectionSignal = this.connectionState;
  readonly errorMessage = this.errorMessageSignal.asReadonly();

  readonly viewModelSignal = computed<OrderLiveViewModel>(() => {
    const orders = this.ordersStateSignal();
    const order = orders[0]?.order ?? null;

    return createOrderViewModel(
      order,
      this.connectionStateSignal(),
      this.errorMessageSignal()
    );
  });
  readonly orderViewModelSignal = this.viewModelSignal;
  readonly viewStateSignal = this.viewModelSignal;
  readonly currentOrderSignal = computed<OrderState | null>(
    () => this.viewModelSignal().order
  );
  readonly connectionLabelSignal = computed(() =>
    connectionStateLabel(this.connectionStateSignal())
  );

  constructor(
    @Optional()
    @Inject(OrdersLiveService)
    ordersLiveService: OrderLiveViewServiceSource | null = null
  ) {
    this.liveService = ordersLiveService;

    const ordersSource = this.resolveObservable(ordersLiveService, [
      'orders$',
      'orders',
      'orderViewModels$',
      'viewModels$'
    ]);
    const connectionSource = this.resolveObservable(ordersLiveService, [
      'connectionState$',
      'connection$',
      'connectionStatus$',
      'status$'
    ]);
    const errorSource = this.resolveObservable(ordersLiveService, [
      'errorMessage$',
      'lastError$',
      'error$'
    ]);

    this.orders$ = ordersSource
      ? (ordersSource as Observable<OrderViewModel[]>)
      : of([]);
    this.orders = this.orders$;
    this.orderViewModels$ = this.orders$;
    this.viewModels$ = this.orders$;

    this.connectionState$ = connectionSource
      ? connectionSource.pipe(
          map(
            (state) =>
              this.normalizeConnectionState(state) ??
              this.latestConnectionState
          ),
          distinctUntilChanged()
        )
      : of<ConnectionState>('disconnected');
    this.connection$ = this.connectionState$;
    this.connectionStatus$ = this.connectionState$;
    this.status$ = this.connectionState$;

    this.errorMessage$ = errorSource
      ? errorSource.pipe(map((error) => this.normalizeErrorMessage(error)))
      : of(null);
    this.lastError$ = this.errorMessage$;
    this.errors$ = this.errorMessage$.pipe(
      filter((message): message is string => message !== null)
    );

    this.order$ = this.orders$.pipe(
      map((orders) => orders[0]?.order ?? null),
      distinctUntilChanged()
    );

    this.viewModel$ = combineLatest([
      this.orders$,
      this.connectionState$,
      this.errorMessage$
    ]).pipe(
      map(([orders, connectionState, errorMessage]) =>
        createOrderViewModel(
          orders[0]?.order ?? null,
          connectionState,
          errorMessage
        )
      ),
      distinctUntilChanged(
        (previous, current) =>
          previous.order?.orderId === current.order?.orderId &&
          previous.order?.version === current.order?.version &&
          previous.connectionState === current.connectionState &&
          previous.errorMessage === current.errorMessage
      ),
      shareReplay({ bufferSize: 1, refCount: true })
    );
    this.viewState$ = this.viewModel$;
    this.state$ = this.viewModel$;

    this.viewSubscriptions.add(
      this.orders$.subscribe({
        next: (orders) => this.ordersStateSignal.set(orders),
        error: () => this.ordersStateSignal.set([])
      })
    );

    this.viewSubscriptions.add(
      this.connectionState$.subscribe({
        next: (state) => {
          this.latestConnectionState = state;
          this.connectionStateSignal.set(state);
        },
        error: () => {
          this.latestConnectionState = 'error';
          this.connectionStateSignal.set('error');
        }
      })
    );

    this.viewSubscriptions.add(
      this.errorMessage$.subscribe({
        next: (message) => {
          this.latestErrorMessage = message;
          this.errorMessageSignal.set(message);
        },
        error: () => {
          this.latestErrorMessage =
            'No fue posible actualizar la presentación del canal de órdenes.';
          this.errorMessageSignal.set(this.latestErrorMessage);
        }
      })
    );
  }

  start(): void {
    this.invokeService(['start', 'connect', 'listen', 'subscribe']);
  }

  startListening(): void {
    this.start();
  }

  listen(): void {
    this.start();
  }

  subscribe(): void {
    this.start();
  }

  connect(): void {
    this.invokeService(['connect', 'start', 'listen', 'subscribe']);
  }

  disconnect(): void {
    this.invokeService(['disconnect', 'stop', 'close']);
    this.latestConnectionState = 'disconnected';
    this.connectionStateSignal.set('disconnected');
  }

  stop(): void {
    this.invokeService(['stop', 'disconnect', 'close']);
    this.latestConnectionState = 'disconnected';
    this.connectionStateSignal.set('disconnected');
  }

  close(): void {
    this.disconnect();
  }

  statusLabel(viewModel: OrderViewModel | null | undefined): string {
    if (!viewModel?.order) {
      return 'SIN ORDEN SELECCIONADA';
    }

    return (
      viewModel.statusLabel ??
      viewModel.orderStatusLabel ??
      orderStatusLabel(viewModel.order.status)
    );
  }

  isTerminal(viewModel: OrderViewModel | null | undefined): boolean {
    if (!viewModel?.order) {
      return false;
    }

    return (
      viewModel.isTerminal ??
      viewModel.terminal ??
      isTerminalOrderStatus(viewModel.order.status)
    );
  }

  isConnectionUnavailable(
    state: ConnectionState | null | undefined
  ): boolean {
    return isUnavailableConnectionState(state);
  }

  connectionMessage(
    state: ConnectionState | null | undefined
  ): string {
    if (state === 'connected' || state === 'open') {
      return 'Canal de órdenes conectado.';
    }

    if (state === 'connecting') {
      return 'Conectando con el canal de órdenes.';
    }

    if (state === 'reconnecting') {
      return 'Reconectando. El último estado conocido sigue visible.';
    }

    if (
      state === 'disconnected' ||
      state === 'closed' ||
      state === 'error'
    ) {
      return 'No hay conexión con el canal de órdenes. Conservamos visible el último estado conocido.';
    }

    return connectionStateLabel(state);
  }

  ngOnDestroy(): void {
    this.viewSubscriptions.unsubscribe();
  }

  private resolveObservable(
    target: OrderLiveViewServiceSource | null,
    keys: readonly string[]
  ): Observable<unknown> | null {
    if (!target) {
      return null;
    }

    const record = target as unknown as Record<string, unknown>;

    for (const key of keys) {
      let candidate: unknown;

      try {
        candidate = record[key];
      } catch {
        continue;
      }

      if (isObservable(candidate)) {
        return candidate;
      }

      if (typeof candidate === 'function') {
        try {
          const result = (candidate as () => unknown).call(target);

          if (isObservable(result)) {
            return result;
          }
        } catch {
          continue;
        }
      }
    }

    return null;
  }

  private invokeService(methodNames: readonly string[]): unknown {
    if (!this.liveService) {
      return undefined;
    }

    const record =
      this.liveService as unknown as Record<string, unknown>;

    for (const methodName of methodNames) {
      const candidate = record[methodName];

      if (typeof candidate !== 'function') {
        continue;
      }

      try {
        return (candidate as () => unknown).call(this.liveService);
      } catch (error) {
        const detail =
          error instanceof Error ? error.message : String(error);
        this.latestConnectionState = 'error';
        this.latestErrorMessage = detail;
        this.connectionStateSignal.set('error');
        this.errorMessageSignal.set(detail);
        console.warn(
          `[OrderLiveViewAdapter] No fue posible ejecutar ${methodName}: ${detail}`,
          error
        );
        return undefined;
      }
    }

    return undefined;
  }

  private normalizeConnectionState(
    value: unknown,
    depth = 0
  ): ConnectionState | null {
    if (typeof value === 'string') {
      return this.connectionStateFromName(value);
    }

    if (typeof value === 'number') {
      if (value === 0) {
        return 'connecting';
      }

      if (value === 1) {
        return 'connected';
      }

      return 'disconnected';
    }

    if (typeof value !== 'object' || value === null || depth > 2) {
      return null;
    }

    const record = value as Record<string, unknown>;

    for (const key of ['connectionState', 'state', 'status', 'type']) {
      if (!(key in record)) {
        continue;
      }

      const nested = this.normalizeConnectionState(record[key], depth + 1);

      if (nested) {
        return nested;
      }
    }

    return null;
  }

  private connectionStateFromName(value: string): ConnectionState | null {
    const normalized = value.trim().toLowerCase();

    switch (normalized) {
      case 'idle':
        return 'idle';
      case 'connecting':
      case 'opening':
        return 'connecting';
      case 'connected':
      case 'online':
      case 'active':
        return 'connected';
      case 'open':
        return 'open';
      case 'reconnecting':
      case 'retrying':
        return 'reconnecting';
      case 'disconnected':
      case 'offline':
      case 'close':
        return 'disconnected';
      case 'closed':
        return 'closed';
      case 'error':
      case 'failed':
      case 'failure':
        return 'error';
      default:
        return null;
    }
  }

  private normalizeErrorMessage(value: unknown): string | null {
    if (value === null || value === undefined) {
      return null;
    }

    if (typeof value === 'string') {
      return value;
    }

    if (value instanceof Error) {
      return value.message;
    }

    return String(value);
  }
}

// === ARCHIVO: client/src/app/features/orders-live/orders-live.providers.ts ===
import type { Provider } from '@angular/core';

import { OrderLiveViewPort } from '../../domain/core/ports/order-live-view.port';
import { RealtimeEventsPort } from '../../domain/core/ports/realtime-events.port';
import { RealtimeEventsAdapter } from '../../domain/core/realtime/realtime-events.adapter';
import { OrderLiveViewAdapter } from './order-live-view.adapter';

/**
 * Composición de la funcionalidad: cada puerto queda enlazado con una única
 * instancia de su adaptador para que la vista, el estado y el canal realtime
 * compartan el mismo ciclo de vida dentro del inyector de la aplicación.
 */
export const ORDERS_LIVE_PROVIDERS: Provider[] = [
  RealtimeEventsAdapter,
  OrderLiveViewAdapter,
  {
    provide: RealtimeEventsPort,
    useExisting: RealtimeEventsAdapter
  },
  {
    provide: OrderLiveViewPort,
    useExisting: OrderLiveViewAdapter
  }
];

export const ordersLiveProviders: Provider[] = ORDERS_LIVE_PROVIDERS;

export const ordersLiveFeatureProviders: Provider[] = ORDERS_LIVE_PROVIDERS;

export function provideOrdersLive(): Provider[] {
  return [...ORDERS_LIVE_PROVIDERS];
}

export default ORDERS_LIVE_PROVIDERS;

// === ARCHIVO: client/src/main.ts ===
import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app/domain/app.component';
import { appConfig } from './app/app.config';

function describeBootstrapError(error: unknown): string {
  if (error instanceof Error) {
    return `${error.name}: ${error.message}`;
  }

  return typeof error === 'string'
    ? error
    : 'Unknown error while starting the orders application';
}

function reportBootstrapError(error: unknown): void {
  console.error(
    `[orders-realtime] Application bootstrap failed. ${describeBootstrapError(error)}`,
    error
  );
}

const applicationRoot = document.querySelector('app-root');

if (applicationRoot === null) {
  reportBootstrapError(
    new Error('The <app-root> host element is missing from index.html.')
  );
} else {
  void bootstrapApplication(AppComponent, appConfig).catch(
    reportBootstrapError
  );
}

// === ARCHIVO: client/src/app/app.config.ts ===
import {
  ApplicationConfig,
  provideZonelessChangeDetection
} from '@angular/core';
import {
  DEFAULT_REALTIME_ENDPOINT_CONFIG,
  REALTIME_ENDPOINT_CONFIG
} from './domain/core/config/realtime-endpoint.config';
import { RealtimeClient } from './domain/core/realtime/realtime-client';
import { RealtimeEventsAdapter } from './domain/core/realtime/realtime-events.adapter';
import { OrdersLiveService } from './domain/core/state/orders-live.service';
import { OrderLiveViewAdapter } from './features/orders-live/order-live-view.adapter';

/**
 * Composición raíz del cliente: el navegador solamente recibe la URL pública
 * del stream y los adaptadores que conectan el transporte con la vista.
 */
export const appConfig: ApplicationConfig = {
  providers: [
    provideZonelessChangeDetection(),
    {
      provide: REALTIME_ENDPOINT_CONFIG,
      useValue: DEFAULT_REALTIME_ENDPOINT_CONFIG
    },
    RealtimeClient,
    RealtimeEventsAdapter,
    OrdersLiveService,
    OrderLiveViewAdapter
  ]
};

// === ARCHIVO: docker-compose.yml ===
# Infraestructura local del reto. SOLO desarrollo: credenciales de ejemplo (local-dev-only), puertos en loopback.
# Levantar: docker compose up -d --wait
name: infra-local
services:
  kafka:
    image: "apache/kafka:3.8.0"
    ports:
      - "127.0.0.1:9092:9092"
    environment:
      KAFKA_NODE_ID: "1"
      KAFKA_PROCESS_ROLES: "broker,controller"
      KAFKA_LISTENERS: "PLAINTEXT://:9092,CONTROLLER://:9093"
      KAFKA_ADVERTISED_LISTENERS: "PLAINTEXT://localhost:9092"
      KAFKA_CONTROLLER_LISTENER_NAMES: "CONTROLLER"
      KAFKA_LISTENER_SECURITY_PROTOCOL_MAP: "CONTROLLER:PLAINTEXT,PLAINTEXT:PLAINTEXT"
      KAFKA_CONTROLLER_QUORUM_VOTERS: "1@localhost:9093"
      KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR: "1"
      KAFKA_TRANSACTION_STATE_LOG_REPLICATION_FACTOR: "1"
      KAFKA_TRANSACTION_STATE_LOG_MIN_ISR: "1"
      KAFKA_GROUP_INITIAL_REBALANCE_DELAY_MS: "0"
    healthcheck:
      test: ["CMD-SHELL","/opt/kafka/bin/kafka-broker-api-versions.sh --bootstrap-server localhost:9092 > /dev/null 2>&1"]
      interval: 15s
      timeout: 10s
      retries: 10
      start_period: 30s


// === ARCHIVO: infra-local/README.md ===
# Infraestructura local

Servicios de soporte para el reto, definidos en `docker-compose.yml` (raiz del repo).

```bash
docker compose up -d --wait
```

| Servicio | Imagen | Puertos (host) |
|---|---|---|
| Apache Kafka (KRaft, un nodo) | `apache/kafka:3.8.0` | 9092 |

Credenciales: solo de desarrollo local (`local-dev-only`, `local`). No son secretos ni deben reutilizarse.
Los scripts de `infra-local/` (tablas, topics) se ejecutan con el compose en estado healthy.


// === ARCHIVO: infra-local/kafka/create-topics.sh ===
#!/usr/bin/env bash
# Crea los topics en Kafka local (idempotente). Ejecutar con el compose levantado y healthy.
set -euo pipefail

docker compose exec -T kafka /opt/kafka/bin/kafka-topics.sh --bootstrap-server localhost:9092 --create --if-not-exists --topic app-events --partitions 1 --replication-factor 1

```
