// TODO(reto): archivo stubbeado; implementa los cuerpos.
/**
 * Errores de dominio de la proyección de órdenes.
 *
 * Los adaptadores traducen estos códigos a respuestas HTTP o a decisiones de
 * reintento; el dominio nunca depende de Express, NestJS ni del cliente Kafka.
 */

export type OrderDomainErrorCode =
  | 'ORDER_UNKNOWN'
  | 'ORDER_EVENT_INVALID'
  | 'ORDER_VALIDATION_FAILED'
  | 'ORDER_VERSION_CONFLICT'
  | 'ORDER_STATE_TRANSITION_INVALID'
  | 'ORDER_NOT_FOUND'
  | 'ORDER_STATE_WRITE_FAILED'
  | 'ORDER_EVENT_PUBLICATION_FAILED'
  | 'ORDER_EVENT_PUBLICATION_UNAVAILABLE';

export interface OrderDomainErrorOptions {
  readonly orderId?: string;
  readonly eventId?: string;
  readonly details?: Readonly<Record<string, unknown>>;
  readonly cause?: unknown;
  readonly retriable?: boolean;
}

export class OrderDomainError extends Error {
  readonly code: OrderDomainErrorCode;
  readonly orderId?: string;
  readonly eventId?: string;
  readonly details: Readonly<Record<string, unknown>>;
  readonly retriable: boolean;

  constructor(
    code: OrderDomainErrorCode,
    message: string,
    options: OrderDomainErrorOptions = {},
  ) {
    super(message);
    this.name = 'OrderDomainError';
    this.code = code;
    this.orderId = options.orderId;
    this.eventId = options.eventId;
    this.details = Object.freeze({ ...(options.details ?? {}) });
    this.retriable = options.retriable ?? false;

    if (options.cause !== undefined) {
      this.cause = options.cause;
    }

    Object.setPrototypeOf(this, new.target.prototype);
  }

  toJSON(): Record<string, unknown> {
    throw new Error('TODO(reto): toJSON');
  }
}

export interface OrderValidationErrorOptions extends OrderDomainErrorOptions {
  readonly issues?: readonly string[];
}

export class OrderValidationError extends OrderDomainError {
  readonly issues: readonly string[];

  constructor(
    message: string,
    options: OrderValidationErrorOptions = {},
  ) {
    super('ORDER_VALIDATION_FAILED', message, options);
    this.name = 'OrderValidationError';
    this.issues = Object.freeze([...(options.issues ?? [])]);
  }
}

export class InvalidOrderEventError extends OrderDomainError {
  readonly issues: readonly string[];

  constructor(
    message: string,
    options: OrderValidationErrorOptions = {},
  ) {
    super('ORDER_EVENT_INVALID', message, options);
    this.name = 'InvalidOrderEventError';
    this.issues = Object.freeze([...(options.issues ?? [])]);
  }
}

export class OrderVersionConflictError extends OrderDomainError {
  readonly currentVersion: number;
  readonly incomingVersion: number;

  constructor(
    orderId: string,
    currentVersion: number,
    incomingVersion: number,
    eventId?: string,
  ) {
    super(
      'ORDER_VERSION_CONFLICT',\n      `Conflicto de versión para la orden ${orderId}: versión actual ${currentVersion}, versión recibida ${incomingVersion}.`,\n      {\n        orderId,\n        ...(eventId !== undefined ? { eventId } : {}),\n        details: { currentVersion, incomingVersion },\n      },\n    );\n    this.name = 'OrderVersionConflictError';\n    this.currentVersion = currentVersion;\n    this.incomingVersion = incomingVersion;\n  }\n}\n\nexport class OrderStateTransitionError extends OrderDomainError {\n  readonly fromStatus: string;\n  readonly toStatus: string;\n\n  constructor(\n    orderId: string,\n    fromStatus: string,\n    toStatus: string,\n    eventId?: string,\n  ) {\n    super(\n      'ORDER_STATE_TRANSITION_INVALID',\n      `Transición inválida para la orden ${orderId}: ${fromStatus} → ${toStatus}.`,\n      {\n        orderId,\n        ...(eventId !== undefined ? { eventId } : {}),\n        details: { fromStatus, toStatus },\n      },\n    );\n    this.name = 'OrderStateTransitionError';\n    this.fromStatus = fromStatus;\n    this.toStatus = toStatus;\n  }\n}\n\nexport class OrderNotFoundError extends OrderDomainError {\n  constructor(orderId: string) {\n    super(\n      'ORDER_NOT_FOUND',\n      `No existe un estado proyectado para la orden ${orderId}.`,\n      { orderId },\n    );\n    this.name = 'OrderNotFoundError';\n  }\n}\n\nexport class OrderStateWriteError extends OrderDomainError {\n  constructor(message: string, options: OrderDomainErrorOptions = {}) {\n    super('ORDER_STATE_WRITE_FAILED', message, {\n      ...options,\n      retriable: options.retriable ?? true,\n    });\n    this.name = 'OrderStateWriteError';\n  }\n}\n\nexport interface OrderEventPublicationErrorOptions\n  extends OrderDomainErrorOptions {\n  readonly topic?: string;\n}\n\nexport class OrderEventPublicationError extends OrderDomainError {\n  readonly topic?: string;\n\n  constructor(\n    message: string,\n    options: OrderEventPublicationErrorOptions = {},\n    code: OrderDomainErrorCode = 'ORDER_EVENT_PUBLICATION_FAILED',\n  ) {\n    super(code, message, {\n      ...options,\n      retriable: options.retriable ?? true,\n    });\n    this.name = 'OrderEventPublicationError';\n    this.topic = options.topic;\n  }\n}\n\nexport class OrderPublicationUnavailableError extends OrderEventPublicationError {\n  constructor(\n    message = 'El broker de eventos no está disponible para confirmar la publicación.',\n    options: OrderEventPublicationErrorOptions = {},\n  ) {\n    super(\n      message,\n      { ...options, retriable: true },\n      'ORDER_EVENT_PUBLICATION_UNAVAILABLE',\n    );\n    this.name = 'OrderPublicationUnavailableError';\n  }\n}\n\nexport function isOrderDomainError(error: unknown): error is OrderDomainError {
        throw new Error('TODO(reto): isOrderDomainError');
      }\n\nexport function isRetriableOrderError(error: unknown): boolean {
        throw new Error('TODO(reto): isRetriableOrderError');
      }\n\nexport function toOrderDomainError(\n  error: unknown,\n  fallbackMessage = 'Error de dominio no identificado.',\n): OrderDomainError {
        throw new Error('TODO(reto): toOrderDomainError');
      }\n\nexport {\n  InvalidOrderEventError as OrderEventInvalidError,\n  InvalidOrderEventError as OrderEventValidationError,\n  OrderVersionConflictError as StaleOrderVersionError,\n  OrderVersionConflictError as OrderStateVersionConflictError,\n  OrderStateTransitionError as InvalidOrderStateTransitionError,\n  OrderStateTransitionError as OrderTransitionError,\n  OrderEventPublicationError as OrderPublicationError,\n};