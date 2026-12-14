// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { AsyncPipe, DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  Inject,
  OnDestroy,
  OnInit,
  Optional,
  Provider
} from '@angular/core';
import {
  Observable,
  Subject,
  catchError,
  combineLatest,
  distinctUntilChanged,
  isObservable,
  map,
  merge,
  of,
  shareReplay,
  startWith
} from 'rxjs';

import {
  ConnectionState,
  isConnectionUnavailable as isUnavailableConnectionState
} from '../../domain/core/models/connection-state.model';
import {
  isTerminalOrderStatus,
  orderStatusLabel
} from '../../domain/core/models/order-state.model';
import { OrderViewModel } from '../../domain/core/models/order-view-model.model';
import { OrdersLiveService } from '../../domain/core/state/orders-live.service';
import { OrderLiveViewAdapter } from './order-live-view.adapter';
import { ordersLiveProviders } from './orders-live.providers';

interface OrderLiveViewSource {
  readonly orders$?: Observable<OrderViewModel[]>;
  readonly orders?: Observable<OrderViewModel[]>;
  readonly connectionState$?: Observable<ConnectionState>;
  readonly connection$?: Observable<ConnectionState>;
  connect?(): void;
  start?(): void;
  disconnect?(): void;
}

interface OrdersLiveServicePort {
  readonly orders$?: Observable<OrderViewModel[]>;
  readonly orders?: Observable<OrderViewModel[]>;
  readonly connectionState$?: Observable<ConnectionState>;
  readonly connection$?: Observable<ConnectionState>;
  connect?(): void;
  start?(): void;
  disconnect?(): void;
}

interface OrdersEmission {
  readonly orders: OrderViewModel[];
  readonly failed: boolean;
}

function normalizeFeatureProviders(candidate: unknown): Provider[] {
  if (Array.isArray(candidate)) {
    return candidate as Provider[];
  }

  if (
    candidate &&
    typeof candidate === 'object' &&
    'ɵproviders' in candidate
  ) {
    const providers = (candidate as { ɵproviders?: unknown }).ɵproviders;
    return Array.isArray(providers) ? (providers as Provider[]) : [];
  }

  return candidate ? [candidate as Provider] : [];
}

function sameOrderCollection(
  previous: readonly OrderViewModel[],
  current: readonly OrderViewModel[]
): boolean {
  if (previous === current) {
    return true;
  }

  if (previous.length !== current.length) {
    return false;
  }

  return previous.every((item, index) => {
    const other = current[index];

    return (
      item.order?.orderId === other.order?.orderId &&
      item.order?.status === other.order?.status &&
      item.order?.version === other.order?.version &&
      item.connectionState === other.connectionState
    );
  });
}

@Component({
  selector: 'app-orders-live',
  standalone: true,
  imports: [AsyncPipe, DatePipe],
  providers: normalizeFeatureProviders(ordersLiveProviders),
  template: `
    <section class="orders-live" aria-labelledby="orders-live-title">
      <header class="orders-live__header">
        <div>
          <p class="orders-live__eyebrow">Tiempo real</p>
          <h2 id="orders-live-title">Órdenes activas</h2>
        </div>

        @if (connectionState$ | async; as connection) {
          <p
            class="connection-badge"
            [class.connection-badge--offline]="isConnectionUnavailable(connection)"
            [class.connection-badge--recovering]="
              connection === 'connecting' || connection === 'reconnecting'
            "
            role="status"
            aria-live="polite"
          >
            <span class="connection-badge__dot" aria-hidden="true"></span>
            {{ connectionMessage(connection) }}
          </p>
        }
      </header>

      @if (connectionState$ | async; as connection) {
        @if (isConnectionUnavailable(connection)) {
          <p class="orders-live__alert" role="alert">
            {{ disconnectedMessage }}
          </p>
        }
      }

      @if (orders$ | async; as orders) {
        @if (orders.length === 0) {
          <p class="orders-live__empty">{{ emptyMessage }}</p>
        } @else {
          <ul
            class="orders-live__list"
            aria-label="Listado de órdenes"
            aria-live="polite"
          >
            @for (order of orders; track trackOrder($index, order)) {
              <li
                class="order-card"
                [attr.data-order-id]="order.order?.orderId"
                [attr.data-status]="order.order?.status"
              >
                <div class="order-card__heading">
                  <h3 class="order-card__title">
                    {{ order.order?.orderId ?? 'Orden sin identificador' }}
                  </h3>
                  <span
                    class="order-card__status"
                    [class.order-card__status--terminal]="isTerminal(order)"
                  >
                    {{ statusLabel(order) }}
                  </span>
                </div>

                <dl class="order-card__details">
                  <div class="order-card__detail">
                    <dt>Actualizada</dt>
                    <dd>{{ order.order?.updatedAt | date: 'medium' }}</dd>
                  </div>
                  <div class="order-card__detail">
                    <dt>Versión</dt>
                    <dd>{{ order.order?.version ?? '—' }}</dd>
                  </div>
                  <div class="order-card__detail">
                    <dt>Último evento</dt>
                    <dd>{{ order.order?.lastEventId ?? '—' }}</dd>
                  </div>
                </dl>
              </li>
            }
          </ul>
        }
      }
    </section>
  `,
  styles: [
    `
      :host {
        display: block;
        color: #172033;
        font-family: Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      }

      .orders-live {
        display: grid;
        gap: 1.25rem;
      }

      .orders-live__header {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 1rem;
      }

      .orders-live__eyebrow {
        margin: 0 0 0.25rem;
        color: #3157c8;
        font-size: 0.75rem;
        font-weight: 700;
        letter-spacing: 0.12em;
        text-transform: uppercase;
      }

      h2 {
        margin: 0;
        font-size: 1.5rem;
      }

      .connection-badge {
        display: inline-flex;
        align-items: center;
        gap: 0.5rem;
        margin: 0;
        padding: 0.5rem 0.75rem;
        border: 1px solid #b9dfc6;
        border-radius: 999px;
        background: #edf9f0;
        color: #17633a;
        font-size: 0.875rem;
        font-weight: 600;
      }

      .connection-badge__dot {
        width: 0.55rem;
        height: 0.55rem;
        border-radius: 50%;
        background: currentColor;
      }

      .connection-badge--recovering {
        border-color: #ead49a;
        background: #fff8e6;
        color: #855d08;
      }

      .connection-badge--offline {
        border-color: #efb4b4;
        background: #fff0f0;
        color: #9f2424;
      }

      .orders-live__alert {
        margin: 0;
        padding: 0.875rem 1rem;
        border-left: 4px solid #b3261e;
        border-radius: 0.375rem;
        background: #fff0f0;
        color: #7d1c18;
        line-height: 1.5;
      }

      .orders-live__empty {
        margin: 0;
        padding: 2.5rem 1rem;
        border: 1px dashed #b8c3d8;
        border-radius: 0.75rem;
        color: #526079;
        text-align: center;
      }

      .orders-live__list {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr));
        gap: 1rem;
        margin: 0;
        padding: 0;
        list-style: none;
      }

      .order-card {
        display: grid;
        gap: 1rem;
        padding: 1.25rem;
        border: 1px solid #d9e0ec;
        border-radius: 0.75rem;
        background: #ffffff;
        box-shadow: 0 0.5rem 1.5rem rgb(23 32 51 / 6%);
      }

      .order-card__heading {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 0.75rem;
      }

      .order-card__title {
        margin: 0;
        font-size: 1.05rem;
        overflow-wrap: anywhere;
      }

      .order-card__status {
        padding: 0.3rem 0.6rem;
        border-radius: 999px;
        background: #eef3ff;
        color: #2446a6;
        font-size: 0.75rem;
        font-weight: 700;
        letter-spacing: 0.04em;
      }

      .order-card__status--terminal {
        background: #edf9f0;
        color: #17633a;
      }

      .order-card__details {
        display: grid;
        gap: 0.65rem;
        margin: 0;
      }

      .order-card__detail {
        display: grid;
        gap: 0.15rem;
      }

      .order-card__detail dt {
        color: #68768d;
        font-size: 0.75rem;
        font-weight: 600;
        text-transform: uppercase;
      }

      .order-card__detail dd {
        margin: 0;
        overflow-wrap: anywhere;
      }

      @media (max-width: 40rem) {
        .orders-live__header {
          align-items: flex-start;
        }

        .connection-badge {
          width: 100%;
        }
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class OrdersLiveComponent implements OnInit, OnDestroy {
  readonly orders$: Observable<OrderViewModel[]>;
  readonly connectionState$: Observable<ConnectionState>;

  readonly emptyMessage = 'No hay órdenes para mostrar en este momento.';
  readonly disconnectedMessage =
    'Se perdió la conexión con el canal de órdenes. Conservamos visible el último estado conocido.';

  private readonly liveView: OrderLiveViewSource | null;
  private readonly ordersLiveService: OrdersLiveServicePort | null;
  private readonly connectionFailure$ = new Subject<ConnectionState>();
  private started = false;

  constructor(
    @Optional()
    @Inject(OrderLiveViewAdapter)
    liveView: OrderLiveViewSource | null,
    @Optional()
    @Inject(OrdersLiveService)
    ordersLiveService: OrdersLiveServicePort | null
  ) {
    this.liveView = liveView;
    this.ordersLiveService = ordersLiveService;

    const ordersSource = this.resolveOrdersSource();
    const connectionSource = this.resolveConnectionSource();

    this.connectionState$ = merge(
      connectionSource.pipe(
        catchError(() => of<ConnectionState>('error'))
      ),
      this.connectionFailure$
    ).pipe(
      startWith<ConnectionState>('connecting'),
      distinctUntilChanged(),
      shareReplay({ bufferSize: 1, refCount: false })
    );

    let lastKnownOrders: OrderViewModel[] = [];

    this.orders$ = combineLatest([
      ordersSource.pipe(
        map((orders): OrdersEmission => ({ orders, failed: false })),
        catchError(() =>
          of<OrdersEmission>({ orders: [], failed: true })
        ),
        startWith<OrdersEmission>({ orders: [], failed: false })
      ),
      this.connectionState$
    ]).pipe(
      map(([emission, connection]) => {
        if (!emission.failed && emission.orders.length > 0) {
          lastKnownOrders = emission.orders;
          return emission.orders;
        }

        if (
          lastKnownOrders.length > 0 &&
          (emission.failed || isUnavailableConnectionState(connection))
        ) {
          return lastKnownOrders;
        }

        if (!emission.failed) {
          lastKnownOrders = [];
        }

        return emission.orders;
      }),
      distinctUntilChanged(sameOrderCollection),
      shareReplay({ bufferSize: 1, refCount: false })
    );
  }

  ngOnInit(): void {
    if (this.started) {
      return;
    }

    this.started = true;

    try {
      if (typeof this.liveView?.connect === 'function') {
        this.liveView.connect();
        return;
      }

      if (typeof this.liveView?.start === 'function') {
        this.liveView.start();
        return;
      }

      if (typeof this.ordersLiveService?.connect === 'function') {
        this.ordersLiveService.connect();
        return;
      }

      this.ordersLiveService?.start?.();
    } catch {
      this.connectionFailure$.next('error');
    }
  }

  ngOnDestroy(): void {
    throw new Error('TODO(reto): ngOnDestroy');
  }

  statusLabel(order: OrderViewModel | null | undefined): string {
    throw new Error('TODO(reto): statusLabel');
  }

  isTerminal(order: OrderViewModel | null | undefined): boolean {
    throw new Error('TODO(reto): isTerminal');
  }

  isConnectionUnavailable(
    state: ConnectionState | null | undefined
  ): boolean {
    throw new Error('TODO(reto): isConnectionUnavailable');
  }

  connectionMessage(state: ConnectionState | null | undefined): string {
    throw new Error('TODO(reto): connectionMessage');
  }

  trackOrder(index: number, order: OrderViewModel): string {
    throw new Error('TODO(reto): trackOrder');
  }

  private resolveOrdersSource(): Observable<OrderViewModel[]> {
    const candidate =
      this.liveView?.orders$ ??
      this.liveView?.orders ??
      this.ordersLiveService?.orders$ ??
      this.ordersLiveService?.orders;

    return isObservable(candidate)
      ? (candidate as Observable<OrderViewModel[]>)
      : of<OrderViewModel[]>([]);
  }

  private resolveConnectionSource(): Observable<ConnectionState> {
    const candidate =
      this.liveView?.connectionState$ ??
      this.liveView?.connection$ ??
      this.ordersLiveService?.connectionState$ ??
      this.ordersLiveService?.connection$;

    return isObservable(candidate)
      ? (candidate as Observable<ConnectionState>)
      : of<ConnectionState>('disconnected');
  }
}