// TODO(reto): archivo stubbeado; implementa los cuerpos.
import type { OrderState } from '../models/order-state.model';

export const ORDER_STATE_QUERY_PORT = 'ORDER_STATE_QUERY_PORT' as const;
export const ORDER_STATE_QUERY = ORDER_STATE_QUERY_PORT;
export const ORDER_STATE_QUERY_TOKEN = ORDER_STATE_QUERY_PORT;

export type OrderStateQueryResult<T> = T | Promise<T>;
export type OrderStateSnapshot = OrderState[];

/**
 * Puerto de lectura del modelo de estados vigente. Permite obtener la
 * instantánea completa para nuevas suscripciones o consultar un pedido
 * puntual sin exponer detalles del almacenamiento al resto del dominio.
 */
export interface OrderStateQueryPort {
  findAll(): OrderStateQueryResult<OrderStateSnapshot>;
  findByOrderId(
    orderId: string,
  ): OrderStateQueryResult<OrderState | null | undefined>;
}

export type OrderStateQuery = OrderStateQueryPort;
export type OrderStateQueryContract = OrderStateQueryPort;
export type OrderStateReader = OrderStateQueryPort;

export function isOrderStateQueryPort(
  candidate: unknown,
): candidate is OrderStateQueryPort {
  throw new Error('TODO(reto): isOrderStateQueryPort');
}