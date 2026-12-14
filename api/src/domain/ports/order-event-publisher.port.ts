import type { EventPublicationReceipt } from '../models/event-publication-receipt.model';
import type { OrderEvent } from '../models/order-event.model';

/**
 * Puerto de salida que publica eventos de pedido en el bus del sistema.
 *
 * La implementación debe confirmar la publicación con los metadatos del broker
 * (topic, partición, offset y marca temporal) y rechazar la operación cuando el
 * evento no pueda confirmarse, para que el llamador decida si reintenta.
 */
export interface OrderEventPublisher {
  /**
   * Publica un evento usando el identificador de la orden como clave de partición
   * y devuelve el acuse confirmado por el broker.
   */
  publish(event: OrderEvent): Promise<EventPublicationReceipt>;
}

/** Alias semántico para los adaptadores que nombran el puerto por su rol. */
export type OrderEventPublisherPort = OrderEventPublisher;

/** Resultado de una publicación confirmada por el adaptador de mensajería. */
export type OrderEventPublicationResult = EventPublicationReceipt;

/** Token de inyección para enlazar el puerto con su adaptador de mensajería. */
export const ORDER_EVENT_PUBLISHER = 'ORDER_EVENT_PUBLISHER';
export const ORDER_EVENT_PUBLISHER_PORT = ORDER_EVENT_PUBLISHER;