import { InjectionToken } from '@angular/core';
import { Observable } from 'rxjs';
import { ConnectionState } from '../models/connection-state.model';
import { OrderViewModel } from '../models/order-view-model.model';

/**
 * Contrato que expone el estado ya preparado para la presentación.
 * La vista no conoce reglas de versionado, reconexión ni EventSource.
 */
export interface OrderLiveView {
  readonly orders$: Observable<OrderViewModel[]>;
  readonly connectionState$: Observable<ConnectionState>;

  readonly orders?: Observable<OrderViewModel[]>;
  readonly connection$?: Observable<ConnectionState>;

  publish?(order: OrderViewModel): void;
  publishOrder?(order: OrderViewModel): void;
  publishOrders?(orders: OrderViewModel[]): void;
  publishConnectionState?(state: ConnectionState): void;
  publishConnection?(state: ConnectionState): void;
  clear?(): void;
}

/**
 * Variante imperativa del puerto para adaptadores que reciben publicaciones
 * desde la capa de aplicación y las convierten en streams para la vista.
 */
export interface OrderLiveViewPublisher {
  publish(order: OrderViewModel): void;
  publishOrder(order: OrderViewModel): void;
  publishOrders(orders: OrderViewModel[]): void;
  publishConnectionState(state: ConnectionState): void;
}

export interface OrderLiveViewSnapshot {
  readonly orders: OrderViewModel[];
  readonly connectionState: ConnectionState;
  readonly errorMessage: string | null;
}

export type OrderLiveViewPort = OrderLiveView;
export type OrderLiveViewSource = OrderLiveView;
export type OrderLiveViewModel = OrderViewModel;

export const ORDER_LIVE_VIEW = new InjectionToken<OrderLiveView>(
  'ORDER_LIVE_VIEW'
);
export const ORDER_LIVE_VIEW_PORT = ORDER_LIVE_VIEW;
export const ORDER_LIVE_VIEW_TOKEN = ORDER_LIVE_VIEW;
export const ORDER_LIVE_VIEW_ADAPTER = ORDER_LIVE_VIEW;

/**
 * Alias con el mismo nombre del contrato para permitir tanto
 * `implements OrderLiveView` como `@Inject(OrderLiveView)`.
 */
export const OrderLiveView = ORDER_LIVE_VIEW;
export const OrderLiveViewPort = ORDER_LIVE_VIEW;