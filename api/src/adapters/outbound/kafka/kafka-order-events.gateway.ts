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