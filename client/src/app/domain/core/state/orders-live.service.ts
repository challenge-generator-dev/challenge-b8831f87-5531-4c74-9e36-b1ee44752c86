import {
  Inject,
  Injectable,
  Injector,
  Optional
} from '@angular/core';
import {
  BehaviorSubject,
  Observable,
  Subject,
  Subscription,
  combineLatest,
  filter,
  isObservable,
  map,
  shareReplay
} from 'rxjs';

import {
  ConnectionState
} from '../models/connection-state.model';
import {
  OrderState,
  isOrderState
} from '../models/order-state.model';
import {
  OrderLiveViewModel,
  OrderViewModel,
  createOrderViewModel
} from '../models/order-view-model.model';
import * as realtimeEventsPortModule from '../ports/realtime-events.port';
import { RealtimeEventsAdapter } from '../realtime/realtime-events.adapter';

/**
 * Contrato estructural mínimo que necesita el servicio. El adaptador real y los
 * dobles de prueba pueden satisfacerlo sin acoplar el servicio a EventSource.
 */
export interface OrdersLiveRealtimeSource {
  readonly events$?: Observable<unknown>;
  readonly orderEvents$?: Observable<unknown>;
  readonly realtimeEvents$?: Observable<unknown>;
  readonly orderStates$?: Observable<unknown>;
  readonly orders$?: Observable<unknown>;
  readonly states$?: Observable<unknown>;
  readonly connectionState$?: Observable<unknown>;
  readonly connection$?: Observable<unknown>;
  readonly connectionStatus$?: Observable<unknown>;
  readonly status$?: Observable<unknown>;
  readonly errors$?: Observable<unknown>;
  readonly error$?: Observable<unknown>;
  connect?(): unknown;
  start?(): unknown;
  open?(): unknown;
  subscribe?(): unknown;
  listen?(): unknown;
  disconnect?(): unknown;
  stop?(): unknown;
  close?(): unknown;
}

/**
 * Mantiene el último estado válido de cada orden. Las reglas de versionado y de
 * conservación del último estado conocido viven aquí, fuera de la vista.
 * La liberación de suscripciones se delega en disconnect(), que el componente
 * dueño invoca al destruirse.
 */
@Injectable({ providedIn: 'root' })
export class OrdersLiveService {
  private readonly realtimeEvents: OrdersLiveRealtimeSource | null;
  private realtimeSubscriptions = new Subscription();
  private readonly boundEventStreams = new Set<Observable<unknown>>();
  private readonly boundConnectionStreams = new Set<Observable<unknown>>();
  private readonly boundErrorStreams = new Set<Observable<unknown>>();

  private readonly ordersById = new Map<string, OrderState>();
  private readonly ordersSubject = new BehaviorSubject<OrderViewModel[]>([]);
  private readonly connectionStateSubject =
    new BehaviorSubject<ConnectionState>('connecting');
  private readonly errorMessageSubject =
    new BehaviorSubject<string | null>(null);
  private readonly dataErrorsSubject = new Subject<string>();

  private currentConnectionState: ConnectionState = 'connecting';
  private currentErrorMessage: string | null = null;
  private started = false;

  readonly orders$: Observable<OrderViewModel[]> =
    this.ordersSubject.asObservable();
  readonly orders: Observable<OrderViewModel[]> = this.orders$;
  readonly orderViewModels$: Observable<OrderViewModel[]> = this.orders$;
  readonly viewModels$: Observable<OrderViewModel[]> = this.orders$;

  readonly orderStates$: Observable<OrderState[]> = this.orders$.pipe(
    map((orders) =>
      orders
        .map((viewModel) => viewModel.order)
        .filter((order): order is OrderState => order !== null)
    )
  );

  readonly connectionState$: Observable<ConnectionState> =
    this.connectionStateSubject.asObservable();
  readonly connection$: Observable<ConnectionState> = this.connectionState$;
  readonly connectionStatus$: Observable<ConnectionState> =
    this.connectionState$;
  readonly status$: Observable<ConnectionState> = this.connectionState$;

  readonly errorMessage$: Observable<string | null> =
    this.errorMessageSubject.asObservable();
  readonly lastError$: Observable<string | null> = this.errorMessage$;
  readonly errors$: Observable<string> = this.errorMessage$.pipe(
    filter((message): message is string => message !== null)
  );
  readonly dataErrors$: Observable<string> =
    this.dataErrorsSubject.asObservable();

  readonly order$: Observable<OrderState | null> = this.orders$.pipe(
    map((orders) => orders[0]?.order ?? null)
  );

  readonly viewModel$: Observable<OrderLiveViewModel> = combineLatest([
    this.orders$,
    this.connectionState$,
    this.errorMessage$
  ]).pipe(
    map(([orders, connectionState, errorMessage]) =>
      createOrderViewModel(
        orders[0]?.order ?? null,
        connectionState,
        errorMessage
      )
    ),
    shareReplay({ bufferSize: 1, refCount: true })
  );
  readonly viewState$: Observable<OrderLiveViewModel> = this.viewModel$;
  readonly state$: Observable<OrderLiveViewModel> = this.viewModel$;

  constructor(
    @Optional()
    @Inject(RealtimeEventsAdapter)
    realtimeEvents: OrdersLiveRealtimeSource | null = null,
    @Optional()
    private readonly injector: Injector | null = null
  ) {
    this.realtimeEvents =
      this.resolveRealtimePort() ?? realtimeEvents;

    if (this.realtimeEvents) {
      this.bindRealtimeSource();
    }
  }

  start(): void {
    if (this.started) {
      return;
    }

    this.started = true;
    this.bindRealtimeSource();

    if (!this.realtimeEvents) {
      this.updateConnectionState('disconnected');
      return;
    }

    const result = this.invokeRealtimeSource([
      'connect',
      'start',
      'open',
      'subscribe',
      'listen'
    ]);

    if (isObservable(result)) {
      this.bindEventStream(result);
    }
  }

  connect(): void {
    this.start();
  }

  startListening(): void {
    this.start();
  }

  listen(): void {
    this.start();
  }

  subscribe(): void {
    this.start();
  }

  disconnect(): void {
    this.started = false;
    this.invokeRealtimeSource([
      'disconnect',
      'stop',
      'close',
      'unsubscribe'
    ]);
    this.unbindRealtimeSource();
    this.updateConnectionState('disconnected');
  }

  stop(): void {
    this.disconnect();
  }

  close(): void {
    this.disconnect();
  }

  restart(): void {
    this.disconnect();
    this.start();
  }

  isStarted(): boolean {
    return this.started;
  }

  applyOrderEvent(event: unknown): boolean {
    const order = this.extractOrderState(event);

    if (!order) {
      this.reportMalformedEvent(event);
      return false;
    }

    return this.applyOrderState(order);
  }

  processEvent(event: unknown): boolean {
    return this.applyOrderEvent(event);
  }

  handleEvent(event: unknown): boolean {
    return this.applyOrderEvent(event);
  }

  applyOrderState(order: OrderState): boolean {
    if (!isOrderState(order)) {
      return false;
    }

    const current = this.ordersById.get(order.orderId);

    if (current && order.version <= current.version) {
      return false;
    }

    this.ordersById.set(order.orderId, order);
    this.publishOrderViewModels();
    return true;
  }

  getOrder(orderId: string): OrderState | null {
    return this.ordersById.get(orderId) ?? null;
  }

  getOrdersSnapshot(): OrderViewModel[] {
    return this.ordersSubject.value.slice();
  }

  getOrderStatesSnapshot(): OrderState[] {
    return Array.from(this.ordersById.values());
  }

  getConnectionStateSnapshot(): ConnectionState {
    return this.currentConnectionState;
  }

  private resolveRealtimePort(): OrdersLiveRealtimeSource | null {
    if (!this.injector) {
      return null;
    }

    const exportedTokens =
      realtimeEventsPortModule as unknown as Record<string, unknown>;
    const tokenNames = [
      'REALTIME_EVENTS_PORT',
      'REALTIME_EVENTS',
      'RealtimeEventsPort',
      'RealtimeEvents',
      'REALTIME_EVENTS_ADAPTER',
      'realtimeEventsPort'
    ];

    for (const tokenName of tokenNames) {
      const token = exportedTokens[tokenName];

      if (token === undefined || token === null) {
        continue;
      }

      const resolved = this.tryResolvePort(token);

      if (resolved) {
        return resolved;
      }
    }

    for (const token of Object.values(exportedTokens)) {
      if (
        typeof token !== 'object' &&
        typeof token !== 'function' &&
        typeof token !== 'string'
      ) {
        continue;
      }

      const resolved = this.tryResolvePort(token);

      if (resolved) {
        return resolved;
      }
    }

    return null;
  }

  private tryResolvePort(token: unknown): OrdersLiveRealtimeSource | null {
    if (!this.injector) {
      return null;
    }

    try {
      const resolved: unknown = this.injector.get(token as any, null);
      return this.isRealtimeSource(resolved) ? resolved : null;
    } catch {
      return null;
    }
  }

  private isRealtimeSource(
    value: unknown
  ): value is OrdersLiveRealtimeSource {
    if (typeof value !== 'object' || value === null) {
      return false;
    }

    const record = value as Record<string, unknown>;
    const sourceMembers = [
      'events$',
      'orderEvents$',
      'realtimeEvents$',
      'orderStates$',
      'orders$',
      'states$',
      'connectionState$',
      'connection$',
      'connect',
      'start'
    ];

    return sourceMembers.some((member) => member in record);
  }

  private bindRealtimeSource(): void {
    const source = this.realtimeEvents;

    if (!source) {
      return;
    }

    const events = this.resolveObservable(source, [
      'events$',
      'orderEvents$',
      'realtimeEvents$',
      'orderStates$',
      'orders$',
      'states$',
      'getEvents',
      'getOrderStates'
    ]);

    if (events) {
      this.bindEventStream(events);
    }

    const connection = this.resolveObservable(source, [
      'connectionState$',
      'connection$',
      'connectionStatus$',
      'status$',
      'getConnectionState'
    ]);

    if (connection) {
      this.bindConnectionStream(connection);
    }

    const errors = this.resolveObservable(source, ['errors$', 'error$']);

    if (errors) {
      this.bindErrorStream(errors);
    }
  }

  private bindEventStream(stream: Observable<unknown>): void {
    if (this.boundEventStreams.has(stream)) {
      return;
    }

    this.boundEventStreams.add(stream);
    this.realtimeSubscriptions.add(
      stream.subscribe({
        next: (event) => this.handleRealtimeEmission(event),
        error: (error) => this.handleRealtimeError(error)
      })
    );
  }

  private bindConnectionStream(stream: Observable<unknown>): void {
    if (this.boundConnectionStreams.has(stream)) {
      return;
    }

    this.boundConnectionStreams.add(stream);
    this.realtimeSubscriptions.add(
      stream.subscribe({
        next: (state) => this.updateConnectionState(state),
        error: (error) => this.handleRealtimeError(error)
      })
    );
  }

  private bindErrorStream(stream: Observable<unknown>): void {
    if (this.boundErrorStreams.has(stream)) {
      return;
    }

    this.boundErrorStreams.add(stream);
    this.realtimeSubscriptions.add(
      stream.subscribe({
        next: (error) => {
          if (typeof error === 'string') {
            this.dataErrorsSubject.next(error);
            return;
          }

          const detail =
            error instanceof Error ? error.message : String(error);
          this.dataErrorsSubject.next(detail);
        },
        error: (error) => this.handleRealtimeError(error)
      })
    );
  }

  private unbindRealtimeSource(): void {
    this.realtimeSubscriptions.unsubscribe();
    this.realtimeSubscriptions = new Subscription();
    this.boundEventStreams.clear();
    this.boundConnectionStreams.clear();
    this.boundErrorStreams.clear();
  }

  private handleRealtimeEmission(emission: unknown): void {
    if (Array.isArray(emission)) {
      for (const event of emission) {
        this.applyOrderEvent(event);
      }
      return;
    }

    this.applyOrderEvent(emission);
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

  private updateConnectionState(value: unknown): void {
    const nextState = this.normalizeConnectionState(value);

    if (!nextState) {
      return;
    }

    this.currentConnectionState = nextState;
    this.connectionStateSubject.next(nextState);

    if (nextState === 'connected' || nextState === 'open') {
      this.currentErrorMessage = null;
    } else if (
      nextState === 'disconnected' ||
      nextState === 'closed'
    ) {
      this.currentErrorMessage =
        'Se perdió la conexión con el canal de órdenes. Conservamos visible el último estado conocido.';
    } else if (nextState === 'error') {
      this.currentErrorMessage =
        'No fue posible recibir actualizaciones del canal de órdenes. Conservamos el último estado conocido.';
    } else if (nextState === 'reconnecting') {
      this.currentErrorMessage =
        'Reconectando con el canal de órdenes. El último estado conocido sigue visible.';
    } else {
      this.currentErrorMessage = null;
    }

    this.errorMessageSubject.next(this.currentErrorMessage);
    this.publishOrderViewModels();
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
      if (!(key in record)) {
        continue;
      }

      const nested = this.normalizeConnectionState(record[key], depth + 1);

      if (nested) {
        return nested;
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

  private publishOrderViewModels(): void {
    const viewModels = Array.from(this.ordersById.values()).map((order) =>
      createOrderViewModel(
        order,
        this.currentConnectionState,
        this.currentErrorMessage
      )
    );

    this.ordersSubject.next(viewModels);
  }

  private handleRealtimeError(error: unknown): void {
    const detail = error instanceof Error ? error.message : String(error);
    this.currentConnectionState = 'error';
    this.currentErrorMessage =
      `No fue posible recibir actualizaciones del canal de órdenes: ${detail}`;
    this.connectionStateSubject.next('error');
    this.errorMessageSubject.next(this.currentErrorMessage);
    this.dataErrorsSubject.next(this.currentErrorMessage);
    this.publishOrderViewModels();
    console.warn(`[OrdersLiveService] ${this.currentErrorMessage}`, error);
  }

  private reportMalformedEvent(event: unknown): void {
    const message =
      'Se descartó un evento realtime sin un estado de orden válido.';
    this.dataErrorsSubject.next(message);
    console.warn(`[OrdersLiveService] ${message}`, event);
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

  private invokeRealtimeSource(
    methodNames: readonly string[]
  ): unknown {
    if (!this.realtimeEvents) {
      return undefined;
    }

    const record =
      this.realtimeEvents as unknown as Record<string, unknown>;

    for (const methodName of methodNames) {
      const candidate = record[methodName];

      if (typeof candidate !== 'function') {
        continue;
      }

      try {
        return (candidate as () => unknown).call(this.realtimeEvents);
      } catch (error) {
        this.handleRealtimeError(error);
        return undefined;
      }
    }

    return undefined;
  }

  private parseJson(value: string): unknown {
    try {
      return JSON.parse(value) as unknown;
    } catch {
      return undefined;
    }
  }
}