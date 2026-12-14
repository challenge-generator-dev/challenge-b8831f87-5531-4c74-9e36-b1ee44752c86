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