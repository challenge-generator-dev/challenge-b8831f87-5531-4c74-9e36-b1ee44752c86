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