// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { Injectable } from '@nestjs/common';
import type { BatchWriteResult } from '../../../domain/models/batch-write-result.model';
import type { OrderState } from '../../../domain/models/order-state.model';
import type { OrderStateQuery } from '../../../domain/ports/order-state-query.port';
import type { OrderStateStore } from '../../../domain/ports/order-state-store.port';

/**
 * Adaptador de salida para la proyección en memoria.
 *
 * El mapa y el registro de eventos son detalles internos de infraestructura:
 * los consumidores del puerto solo reciben copias del estado y resultados de
 * escritura, nunca referencias mutables del almacenamiento.
 */
@Injectable()
export class InMemoryOrderStateStore
  implements OrderStateStore, OrderStateQuery
{
  private readonly statesByOrderId = new Map<string, OrderState>();

  private readonly processedEventIds = new Set<string>();

  /**
   * Recupera la proyección vigente de una orden, si existe.
   */
  async findByOrderId(orderId: string): Promise<OrderState | undefined> {
    // TODO(reto): consultar el mapa y devolver una copia inmutable para evitar
    // que el llamador modifique el estado almacenado por referencia.
    throw new Error('TODO(reto): implementar la consulta por identificador.');
  }

  /**
   * Entrega la instantánea completa usada para inicializar una conexión SSE.
   */
  async findAll(): Promise<OrderState[]> {
    // TODO(reto): construir una instantánea consistente con copias de cada
    // estado, sin exponer la colección interna ni sus referencias.
    throw new Error('TODO(reto): implementar la instantánea de órdenes.');
  }

  /**
   * Alias de consulta para los adaptadores que nombran la operación getState.
   */
  async getOrderState(orderId: string): Promise<OrderState | undefined> {
    throw new Error('TODO(reto): getOrderState');
  }

  /**
   * Persiste una proyección individual respetando las reglas del agregado.
   */
  async save(state: OrderState): Promise<void> {
    // TODO(reto): validar la versión entrante, conservar el estado previo ante
    // un conflicto y almacenar una copia del nuevo valor cuando sea aplicable.
    throw new Error('TODO(reto): implementar la escritura de estado.');
  }

  /**
   * Aplica un lote de proyecciones de forma atómica desde la perspectiva del
   * llamador: una entrada inválida o un fallo no debe dejar escrituras parciales.
   */
  async saveBatch(states: readonly OrderState[]): Promise<BatchWriteResult> {
    // TODO(reto): validar el lote completo, preparar las copias resultantes,
    // confirmar la operación atómica y devolver el detalle de la escritura.
    throw new Error('TODO(reto): implementar la escritura por lotes.');
  }

  /**
   * Indica si un evento ya fue incorporado a la proyección.
   */
  async hasProcessedEvent(eventId: string): Promise<boolean> {
    // TODO(reto): consultar el registro de identificadores procesados sin
    // confundir la idempotencia por evento con el control de versión.
    throw new Error('TODO(reto): implementar la consulta de idempotencia.');
  }

  /**
   * Registra un evento como procesado después de confirmar su proyección.
   */
  async markEventProcessed(eventId: string): Promise<void> {
    // TODO(reto): registrar el identificador únicamente cuando la operación
    // que lo originó haya quedado confirmada en el almacenamiento.
    throw new Error('TODO(reto): implementar el registro de eventos.');
  }

  /**
   * Restablece el adaptador para escenarios de prueba aislados.
   */
  async clear(): Promise<void> {
    // TODO(reto): limpiar de forma coordinada las proyecciones y los eventos
    // procesados, sin alterar instancias externas previamente entregadas.
    throw new Error('TODO(reto): implementar el reinicio del almacenamiento.');
  }
}