import {
  Inject,
  Injectable,
  OnDestroy,
  Optional,
  computed,
  signal
} from '@angular/core';
import {
  Observable,
  Subscription,
  combineLatest,
  distinctUntilChanged,
  filter,
  isObservable,
  map,
  of,
  shareReplay
} from 'rxjs';

import {
  ConnectionState,
  connectionStateLabel,
  isConnectionUnavailable as isUnavailableConnectionState
} from '../../domain/core/models/connection-state.model';
import {
  OrderState,
  isTerminalOrderStatus,
  orderStatusLabel
} from '../../domain/core/models/order-state.model';
import {
  OrderLiveViewModel,
  OrderViewModel,
  createOrderViewModel
} from '../../domain/core/models/order-view-model.model';
import type { OrderLiveViewPort } from '../../domain/core/ports/order-live-view.port';
import { OrdersLiveService } from '../../domain/core/state/orders-live.service';

/**
 * Puerto de presentación: expone observables para la plantilla y Signals para
 * consumidores que prefieran leer el estado sin suscribirse manualmente.
 */
export interface OrderLiveViewServiceSource {
  readonly orders$?: Observable<OrderViewModel[]>;
  readonly orders?: Observable<OrderViewModel[]>;
  readonly orderViewModels$?: Observable<OrderViewModel[]>;
  readonly viewModels$?: Observable<OrderViewModel[]>;
  readonly connectionState$?: Observable<ConnectionState>;
  readonly connection$?: Observable<ConnectionState>;
  readonly connectionStatus$?: Observable<ConnectionState>;
  readonly status$?: Observable<ConnectionState>;
  readonly viewModel$?: Observable<OrderLiveViewModel>;
  readonly viewState$?: Observable<OrderLiveViewModel>;
  readonly errorMessage$?: Observable<string | null>;
  readonly lastError$?: Observable<string | null>;
  readonly error$?: Observable<string | null>;
  connect?(): unknown;
  start?(): unknown;
  listen?(): unknown;
  subscribe?(): unknown;
  disconnect?(): unknown;
  stop?(): unknown;
  close?(): unknown;
}

export type OrderLiveViewAdapterPort = OrderLiveViewPort;

/**
 * Adaptador de presentación. No decide si una transición o versión es válida:
 * únicamente organiza el estado publicado por OrdersLiveService.
 */
@Injectable({ providedIn: 'root' })
export class OrderLiveViewAdapter implements OnDestroy {
  private readonly liveService: OrderLiveViewServiceSource | null;
  private readonly viewSubscriptions = new Subscription();

  private readonly ordersStateSignal = signal<OrderViewModel[]>([]);
  private readonly connectionStateSignal =
    signal<ConnectionState>('connecting');
  private readonly errorMessageSignal = signal<string | null>(null);

  private latestConnectionState: ConnectionState = 'connecting';
  private latestErrorMessage: string | null = null;

  readonly orders$: Observable<OrderViewModel[]>;
  readonly orders: Observable<OrderViewModel[]>;
  readonly orderViewModels$: Observable<OrderViewModel[]>;
  readonly viewModels$: Observable<OrderViewModel[]>;

  readonly connectionState$: Observable<ConnectionState>;
  readonly connection$: Observable<ConnectionState>;
  readonly connectionStatus$: Observable<ConnectionState>;
  readonly status$: Observable<ConnectionState>;

  readonly errorMessage$: Observable<string | null>;
  readonly lastError$: Observable<string | null>;
  readonly errors$: Observable<string>;

  readonly order$: Observable<OrderState | null>;
  readonly viewModel$: Observable<OrderLiveViewModel>;
  readonly viewState$: Observable<OrderLiveViewModel>;
  readonly state$: Observable<OrderLiveViewModel>;

  readonly ordersSignal = this.ordersStateSignal.asReadonly();
  readonly ordersState = this.ordersSignal;
  readonly connectionState = this.connectionStateSignal.asReadonly();
  readonly connectionSignal = this.connectionState;
  readonly errorMessage = this.errorMessageSignal.asReadonly();

  readonly viewModelSignal = computed<OrderLiveViewModel>(() => {
    const orders = this.ordersStateSignal();
    const order = orders[0]?.order ?? null;

    return createOrderViewModel(
      order,
      this.connectionStateSignal(),
      this.errorMessageSignal()
    );
  });
  readonly orderViewModelSignal = this.viewModelSignal;
  readonly viewStateSignal = this.viewModelSignal;
  readonly currentOrderSignal = computed<OrderState | null>(
    () => this.viewModelSignal().order
  );
  readonly connectionLabelSignal = computed(() =>
    connectionStateLabel(this.connectionStateSignal())
  );

  constructor(
    @Optional()
    @Inject(OrdersLiveService)
    ordersLiveService: OrderLiveViewServiceSource | null = null
  ) {
    this.liveService = ordersLiveService;

    const ordersSource = this.resolveObservable(ordersLiveService, [
      'orders$',
      'orders',
      'orderViewModels$',
      'viewModels$'
    ]);
    const connectionSource = this.resolveObservable(ordersLiveService, [
      'connectionState$',
      'connection$',
      'connectionStatus$',
      'status$'
    ]);
    const errorSource = this.resolveObservable(ordersLiveService, [
      'errorMessage$',
      'lastError$',
      'error$'
    ]);

    this.orders$ = ordersSource
      ? (ordersSource as Observable<OrderViewModel[]>)
      : of([]);
    this.orders = this.orders$;
    this.orderViewModels$ = this.orders$;
    this.viewModels$ = this.orders$;

    this.connectionState$ = connectionSource
      ? connectionSource.pipe(
          map(
            (state) =>
              this.normalizeConnectionState(state) ??
              this.latestConnectionState
          ),
          distinctUntilChanged()
        )
      : of<ConnectionState>('disconnected');
    this.connection$ = this.connectionState$;
    this.connectionStatus$ = this.connectionState$;
    this.status$ = this.connectionState$;

    this.errorMessage$ = errorSource
      ? errorSource.pipe(map((error) => this.normalizeErrorMessage(error)))
      : of(null);
    this.lastError$ = this.errorMessage$;
    this.errors$ = this.errorMessage$.pipe(
      filter((message): message is string => message !== null)
    );

    this.order$ = this.orders$.pipe(
      map((orders) => orders[0]?.order ?? null),
      distinctUntilChanged()
    );

    this.viewModel$ = combineLatest([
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
      distinctUntilChanged(
        (previous, current) =>
          previous.order?.orderId === current.order?.orderId &&
          previous.order?.version === current.order?.version &&
          previous.connectionState === current.connectionState &&
          previous.errorMessage === current.errorMessage
      ),
      shareReplay({ bufferSize: 1, refCount: true })
    );
    this.viewState$ = this.viewModel$;
    this.state$ = this.viewModel$;

    this.viewSubscriptions.add(
      this.orders$.subscribe({
        next: (orders) => this.ordersStateSignal.set(orders),
        error: () => this.ordersStateSignal.set([])
      })
    );

    this.viewSubscriptions.add(
      this.connectionState$.subscribe({
        next: (state) => {
          this.latestConnectionState = state;
          this.connectionStateSignal.set(state);
        },
        error: () => {
          this.latestConnectionState = 'error';
          this.connectionStateSignal.set('error');
        }
      })
    );

    this.viewSubscriptions.add(
      this.errorMessage$.subscribe({
        next: (message) => {
          this.latestErrorMessage = message;
          this.errorMessageSignal.set(message);
        },
        error: () => {
          this.latestErrorMessage =
            'No fue posible actualizar la presentación del canal de órdenes.';
          this.errorMessageSignal.set(this.latestErrorMessage);
        }
      })
    );
  }

  start(): void {
    this.invokeService(['start', 'connect', 'listen', 'subscribe']);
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

  connect(): void {
    this.invokeService(['connect', 'start', 'listen', 'subscribe']);
  }

  disconnect(): void {
    this.invokeService(['disconnect', 'stop', 'close']);
    this.latestConnectionState = 'disconnected';
    this.connectionStateSignal.set('disconnected');
  }

  stop(): void {
    this.invokeService(['stop', 'disconnect', 'close']);
    this.latestConnectionState = 'disconnected';
    this.connectionStateSignal.set('disconnected');
  }

  close(): void {
    this.disconnect();
  }

  statusLabel(viewModel: OrderViewModel | null | undefined): string {
    if (!viewModel?.order) {
      return 'SIN ORDEN SELECCIONADA';
    }

    return (
      viewModel.statusLabel ??
      viewModel.orderStatusLabel ??
      orderStatusLabel(viewModel.order.status)
    );
  }

  isTerminal(viewModel: OrderViewModel | null | undefined): boolean {
    if (!viewModel?.order) {
      return false;
    }

    return (
      viewModel.isTerminal ??
      viewModel.terminal ??
      isTerminalOrderStatus(viewModel.order.status)
    );
  }

  isConnectionUnavailable(
    state: ConnectionState | null | undefined
  ): boolean {
    return isUnavailableConnectionState(state);
  }

  connectionMessage(
    state: ConnectionState | null | undefined
  ): string {
    if (state === 'connected' || state === 'open') {
      return 'Canal de órdenes conectado.';
    }

    if (state === 'connecting') {
      return 'Conectando con el canal de órdenes.';
    }

    if (state === 'reconnecting') {
      return 'Reconectando. El último estado conocido sigue visible.';
    }

    if (
      state === 'disconnected' ||
      state === 'closed' ||
      state === 'error'
    ) {
      return 'No hay conexión con el canal de órdenes. Conservamos visible el último estado conocido.';
    }

    return connectionStateLabel(state);
  }

  ngOnDestroy(): void {
    this.viewSubscriptions.unsubscribe();
  }

  private resolveObservable(
    target: OrderLiveViewServiceSource | null,
    keys: readonly string[]
  ): Observable<unknown> | null {
    if (!target) {
      return null;
    }

    const record = target as unknown as Record<string, unknown>;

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

  private invokeService(methodNames: readonly string[]): unknown {
    if (!this.liveService) {
      return undefined;
    }

    const record =
      this.liveService as unknown as Record<string, unknown>;

    for (const methodName of methodNames) {
      const candidate = record[methodName];

      if (typeof candidate !== 'function') {
        continue;
      }

      try {
        return (candidate as () => unknown).call(this.liveService);
      } catch (error) {
        const detail =
          error instanceof Error ? error.message : String(error);
        this.latestConnectionState = 'error';
        this.latestErrorMessage = detail;
        this.connectionStateSignal.set('error');
        this.errorMessageSignal.set(detail);
        console.warn(
          `[OrderLiveViewAdapter] No fue posible ejecutar ${methodName}: ${detail}`,
          error
        );
        return undefined;
      }
    }

    return undefined;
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

  private normalizeErrorMessage(value: unknown): string | null {
    if (value === null || value === undefined) {
      return null;
    }

    if (typeof value === 'string') {
      return value;
    }

    if (value instanceof Error) {
      return value.message;
    }

    return String(value);
  }
}