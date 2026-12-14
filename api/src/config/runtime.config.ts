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