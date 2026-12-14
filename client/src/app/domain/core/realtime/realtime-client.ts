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