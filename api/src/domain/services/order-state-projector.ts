// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { Injectable } from '@nestjs/common';
import type { BatchWriteResult } from '../models/batch-write-result.model';
import type { EventPublicationReceipt } from '../models/event-publication-receipt.model';
import type { OrderEvent } from '../models/order-event.model';
import type { OrderEventIntake } from '../ports/order-event-intake.port';
import type { OrderEventPublisher } from '../ports/order-event-publisher.port';
import type { OrderStateObserver } from '../ports/order-state-observer.port';
import type { OrderStateStore } from '../ports/order-state-store.port';

/**
 * Coordina el flujo de eventos sin conocer Kafka ni HTTP.
 *
 * La clase se ofrece como implementación del puerto OrderEventIntake: los
 * adaptadores de entrada delegan aquí tanto la publicación como la proyección
 * de los eventos ya decodificados.
 */
@Injectable()
export class OrderStateProjector implements OrderEventIntake {
  constructor(
    private readonly eventPublisher: OrderEventPublisher,
    private readonly orderStateStore: OrderStateStore,
    private readonly orderStateObserver: OrderStateObserver,
  ) {}

  /**
   * Valida un evento recibido por HTTP y solicita su publicación en el broker.
   * Debe devolver la confirmación real obtenida del publicador.
   */
  async publish(event: OrderEvent): Promise<EventPublicationReceipt> {
    throw new Error('TODO(reto): publish');
  }

  /**
   * Proyecta un evento consumido respetando idempotencia, versión y transición.
   * La notificación solo corresponde cuando la proyección fue aplicada.
   */
  async handle(event: OrderEvent): Promise<BatchWriteResult> {
    // TODO(reto): validar el evento, consultar la proyección vigente,
    // descartar duplicados o versiones obsoletas, aplicar la transición,
    // persistir el resultado y notificar el nuevo estado cuando corresponda.
    throw new Error('TODO(reto): implementar la proyección de eventos.');
  }

  /**
   * Alias de entrada para adaptadores que expresan la operación como ingesta.
   * Conserva una única ruta de ejecución hacia la proyección principal.
   */
  async ingest(event: OrderEvent): Promise<BatchWriteResult> {
    throw new Error('TODO(reto): ingest');
  }
}