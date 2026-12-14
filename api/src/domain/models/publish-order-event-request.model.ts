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