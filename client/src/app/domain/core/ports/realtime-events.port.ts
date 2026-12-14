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