import type { BatchWriteResult } from '../models/batch-write-result.model';
import type { OrderState } from '../models/order-state.model';

/**
 * Puerto de salida que define la persistencia del estado proyectado de las órdenes.
 *
 * El dominio sólo conoce esta abstracción: la implementación concreta puede ser
 * un almacén en memoria, una base de datos o un adaptador de pruebas. Todas las
 * operaciones trabajan con copias para que el llamador nunca comparta referencias
 * mutables con el almacenamiento.
 */
export interface OrderStateStore {
  /**
   * Devuelve la última versión conocida de la orden o `undefined` si todavía no
   * existe una proyección para ese identificador.
   */
  findByOrderId(orderId: string): Promise<OrderState | undefined>;

  /**
   * Persiste el estado completo de una orden. La operación reemplaza la versión
   * previa de forma atómica y falla sin efectos parciales cuando el estado no es válido.
   */
  save(state: OrderState): Promise<void>;

  /**
   * Aplica un lote de estados como una sola unidad transaccional. Si una entrada
   * es inválida o una escritura falla, se restauran los valores previos del lote
   * y el resultado describe qué ocurrió.
   */
  saveBatch(states: OrderState[]): Promise<BatchWriteResult>;
}

/** Alias semántico para los adaptadores que nombran el puerto por su rol. */
export type OrderStateStorePort = OrderStateStore;

/** Token de inyección para enlazar el puerto con su adaptador de persistencia. */
export const ORDER_STATE_STORE = 'ORDER_STATE_STORE';
export const ORDER_STATE_STORE_PORT = ORDER_STATE_STORE;