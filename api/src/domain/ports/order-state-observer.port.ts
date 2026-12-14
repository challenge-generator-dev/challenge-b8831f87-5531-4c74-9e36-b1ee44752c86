// TODO(reto): archivo stubbeado; implementa los cuerpos.
import type { OrderState } from '../models/order-state.model';

export const ORDER_STATE_OBSERVER_PORT = 'ORDER_STATE_OBSERVER_PORT' as const;
export const ORDER_STATE_OBSERVER = ORDER_STATE_OBSERVER_PORT;
export const ORDER_STATE_OBSERVER_TOKEN = ORDER_STATE_OBSERVER_PORT;

export type OrderStateObserverResult = void | Promise<void>;

/**
 * Puerto de salida que recibe un estado después de haber sido confirmado
 * por la proyección. Sus adaptadores deciden cómo difundirlo sin que el
 * dominio conozca el mecanismo de transporte utilizado.
 */
export interface OrderStateObserverPort {
  notify(state: OrderState): OrderStateObserverResult;
}

export type OrderStateObserver = OrderStateObserverPort;
export type OrderStateObserverContract = OrderStateObserverPort;
export type OrderStateNotifier = OrderStateObserverPort;

export function isOrderStateObserverPort(
  candidate: unknown,
): candidate is OrderStateObserverPort {
  throw new Error('TODO(reto): isOrderStateObserverPort');
}