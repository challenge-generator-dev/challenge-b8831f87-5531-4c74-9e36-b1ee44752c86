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