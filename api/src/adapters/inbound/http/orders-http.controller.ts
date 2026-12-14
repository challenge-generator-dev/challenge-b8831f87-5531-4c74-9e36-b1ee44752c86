import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  Optional,
  Post,
  Req,
  Res,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import type { EventPublicationReceipt } from '../../../domain/models/event-publication-receipt.model';
import type { PublishOrderEventRequest } from '../../../domain/models/publish-order-event-request.model';
import {
  ORDER_EVENT_INTAKE,
  type OrderEventIntake,
} from '../../../domain/ports/order-event-intake.port';
import {
  ORDER_STATE_QUERY,
  type OrderStateQuery,
} from '../../../domain/ports/order-state-query.port';
import { OrderStateStreamHub } from '../../outbound/realtime/order-state-stream.hub';

/**
 * Adaptador HTTP de entrada para los endpoints de órdenes.
 *
 * La traducción entre HTTP, SSE y el dominio pertenece a esta capa; las reglas
 * de publicación, proyección y consulta permanecen detrás de los puertos.
 */
@Controller('api/orders')
export class OrdersHttpController {
  constructor(
    @Optional()
    @Inject(ORDER_EVENT_INTAKE)
    private readonly orderEventIntake: OrderEventIntake,
    @Optional()
    @Inject(ORDER_STATE_QUERY)
    private readonly orderStateQuery: OrderStateQuery,
    @Optional()
    private readonly orderStateStreamHub: OrderStateStreamHub,
  ) {}

  /**
   * Recibe una solicitud de publicación y devuelve la confirmación del broker.
   * Respuesta exitosa: HTTP 202 con un EventPublicationReceipt.
   */
  @Post('events')
  @HttpCode(HttpStatus.ACCEPTED)
  async publishOrderEvent(
    @Body() body: PublishOrderEventRequest,
  ): Promise<EventPublicationReceipt> {
    // TODO(reto): validar el cuerpo con el contrato del dominio, traducir los
    // errores de entrada a HTTP 400, delegar la publicación en el puerto de
    // entrada y mapear conflictos de transición a 422 y caídas del broker a 503.
    throw new Error('TODO(reto): implementar el endpoint de publicación.');
  }

  /**
   * Abre una conexión SSE, entrega primero la instantánea vigente y mantiene
   * la suscripción activa para los cambios posteriores.
   */
  @Get('stream')
  streamOrderStates(
    @Req() request: Request,
    @Res() response: Response,
  ): void {
    // TODO(reto): configurar la respuesta como text/event-stream, desactivar
    // el buffering del proxy, consultar la instantánea mediante el puerto de
    // consulta, registrar la conexión en el hub y liberar la suscripción
    // cuando el cliente cierre la petición.
    throw new Error('TODO(reto): implementar el stream SSE de órdenes.');
  }
}