import { describe, expect, it } from '@jest/globals';
import { BehaviorSubject, Observable, Subscription } from 'rxjs';

import { ConnectionState } from '../app/domain/core/models/connection-state.model';
import { OrderState } from '../app/domain/core/models/order-state.model';
import {
  OrderViewModel,
  createOrderViewModel
} from '../app/domain/core/models/order-view-model.model';
import { OrdersLiveComponent } from '../app/features/orders-live/orders-live.component';

class FakeOrderLiveView {
  private readonly ordersSubject = new BehaviorSubject<OrderViewModel[]>([]);
  private readonly connectionSubject = new BehaviorSubject<ConnectionState>(
    'connecting'
  );

  readonly orders$ = this.ordersSubject.asObservable();
  readonly connectionState$ = this.connectionSubject.asObservable();

  connectCalls = 0;

  connect(): void {
    this.connectCalls += 1;
    this.connectionSubject.next('connected');
  }

  disconnect(): void {
    this.connectionSubject.next('disconnected');
  }

  emitOrders(orders: OrderViewModel[]): void {
    this.ordersSubject.next(orders);
  }

  emitConnection(state: ConnectionState): void {
    this.connectionSubject.next(state);
  }
}

function buildOrderState(
  orderId: string,
  status: string,
  version: number
): OrderState {
  return {
    orderId,
    status,
    version,
    updatedAt: '2026-03-01T10:15:00.000Z',
    lastEventId: `evt-${orderId}-${version}`
  };
}

function buildOrderViewModel(
  orderId: string,
  status: string,
  connection: ConnectionState = 'connected',
  version = 1
): OrderViewModel {
  return createOrderViewModel(
    buildOrderState(orderId, status, version),
    connection
  );
}

function latestValue<T>(source: Observable<T>): T {
  let latest: T | undefined;
  let emitted = false;

  const subscription = source.subscribe((value) => {
    latest = value;
    emitted = true;
  });
  subscription.unsubscribe();

  if (!emitted) {
    throw new Error('Se esperaba al menos una emisión sincrónica.');
  }

  return latest as T;
}

describe('OrdersLiveComponent', () => {
  it('renderiza el estado actual de las ordenes', () => {
    const fake = new FakeOrderLiveView();
    fake.emitOrders([
      buildOrderViewModel('ORD-1001', 'CREATED'),
      buildOrderViewModel('ORD-1002', 'IN_PREPARATION')
    ]);

    const component = new OrdersLiveComponent(fake, null);
    component.ngOnInit();

    const orders = latestValue(component.orders$);
    const connection = latestValue(component.connectionState$);

    expect(fake.connectCalls).toBe(1);
    expect(orders.map((item) => item.order?.orderId)).toEqual([
      'ORD-1001',
      'ORD-1002'
    ]);
    expect(orders.map((item) => component.statusLabel(item))).toEqual([
      'CREADA',
      'EN PREPARACIÓN'
    ]);
    expect(component.isConnectionUnavailable(connection)).toBe(false);
  });

  it('refleja en vivo una orden actualizada', () => {
    const fake = new FakeOrderLiveView();
    const component = new OrdersLiveComponent(fake, null);
    const snapshots: OrderViewModel[][] = [];
    const subscription: Subscription = component.orders$.subscribe((orders) =>
      snapshots.push(orders)
    );

    component.ngOnInit();
    fake.emitOrders([buildOrderViewModel('ORD-2001', 'CONFIRMED')]);
    fake.emitOrders([
      buildOrderViewModel('ORD-2001', 'OUT_FOR_DELIVERY', 'connected', 2)
    ]);

    const latest = snapshots[snapshots.length - 1];

    expect(latest).toHaveLength(1);
    expect(latest[0].order?.orderId).toBe('ORD-2001');
    expect(latest[0].order?.status).toBe('OUT_FOR_DELIVERY');
    expect(component.statusLabel(latest[0])).toBe('EN CAMINO');

    subscription.unsubscribe();
  });

  it('muestra el estado vacio cuando no hay ordenes', () => {
    const fake = new FakeOrderLiveView();
    const component = new OrdersLiveComponent(fake, null);

    component.ngOnInit();
    fake.emitOrders([]);

    const orders = latestValue(component.orders$);
    const connection = latestValue(component.connectionState$);

    expect(orders).toEqual([]);
    expect(connection).toBe('connected');
    expect(component.emptyMessage).toContain('No hay órdenes');
    expect(component.isConnectionUnavailable(connection)).toBe(false);
  });

  it('muestra el error de conexion sin borrar el ultimo estado', () => {
    const fake = new FakeOrderLiveView();
    const component = new OrdersLiveComponent(fake, null);
    const snapshots: OrderViewModel[][] = [];
    const connectionStates: ConnectionState[] = [];

    const ordersSubscription = component.orders$.subscribe((orders) =>
      snapshots.push(orders)
    );
    const connectionSubscription = component.connectionState$.subscribe(
      (state) => connectionStates.push(state)
    );

    component.ngOnInit();
    fake.emitOrders([buildOrderViewModel('ORD-3001', 'IN_PREPARATION')]);
    fake.emitConnection('disconnected');
    fake.emitOrders([]);

    const latestOrders = snapshots[snapshots.length - 1];
    const latestConnection =
      connectionStates[connectionStates.length - 1];

    expect(latestOrders.map((item) => item.order?.orderId)).toEqual([
      'ORD-3001'
    ]);
    expect(latestConnection).toBe('disconnected');
    expect(component.isConnectionUnavailable(latestConnection)).toBe(true);
    expect(component.connectionMessage(latestConnection)).toContain(
      'último estado conocido'
    );

    ordersSubscription.unsubscribe();
    connectionSubscription.unsubscribe();
  });
});