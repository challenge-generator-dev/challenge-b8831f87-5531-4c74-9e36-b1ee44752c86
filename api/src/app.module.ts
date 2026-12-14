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