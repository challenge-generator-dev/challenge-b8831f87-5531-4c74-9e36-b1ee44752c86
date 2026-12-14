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