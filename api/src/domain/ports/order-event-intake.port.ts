import type { EventPublicationReceipt } from '../models/event-publication-receipt.model';
import type { PublishOrderEventRequest } from '../models/publish-order-event-request.model';

/**
 * Puerto de entrada que recibe las solicitudes de publicación de eventos de pedido.
 *
 * Los adaptadores de entrada (controlador HTTP, consumidor del bus) entregan aquí
 * la solicitud ya deserializada y obtienen el acuse de publicación confirmado.
 * La implementación valida la entrada, coordina la publicación y dispara la
 * proyección del estado; el adaptador sólo traduce el resultado a su protocolo.
 */
export interface OrderEventIntake {
  /**
   * Recibe un evento de pedido, lo publica y devuelve el acuse del broker.
   * Rechaza la operación cuando la solicitud es inválida o el bus no confirma.
   */
  publish(
    request: PublishOrderEventRequest,
  ): Promise<EventPublicationReceipt>;
}

/** Alias semántico para los adaptadores que nombran el puerto por su rol. */
export type OrderEventIntakePort = OrderEventIntake;

/** Token de inyección para enlazar el puerto con su implementación concreta. */
export const ORDER_EVENT_INTAKE = 'ORDER_EVENT_INTAKE';
export const ORDER_EVENT_INTAKE_PORT = ORDER_EVENT_INTAKE;