// Modelo de estado de una orden tal como lo ve el dominio.
// Las transiciones válidas se declaran aquí; ningún adaptador las reinterpreta.

export const OrderStatus = {
  CREATED: 'CREATED',
  CONFIRMED: 'CONFIRMED',
  IN_PREPARATION: 'IN_PREPARATION',
  OUT_FOR_DELIVERY: 'OUT_FOR_DELIVERY',
  DELIVERED: 'DELIVERED',
  CANCELLED: 'CANCELLED',
} as const;

export type OrderStatus = (typeof OrderStatus)[keyof typeof OrderStatus];

export interface OrderState {
  orderId: string;
  status: OrderStatus;
  version: number;
  updatedAt: string;
  lastEventId: string;
}

export type ProjectedOrderState = OrderState;

export const ORDER_STATUSES: readonly OrderStatus[] = [
  OrderStatus.CREATED,
  OrderStatus.CONFIRMED,
  OrderStatus.IN_PREPARATION,
  OrderStatus.OUT_FOR_DELIVERY,
  OrderStatus.DELIVERED,
  OrderStatus.CANCELLED,
];

export const TERMINAL_ORDER_STATUSES: readonly OrderStatus[] = [
  OrderStatus.DELIVERED,
  OrderStatus.CANCELLED,
];

export const ORDER_STATUS_TRANSITIONS: Readonly<
  Record<OrderStatus, readonly OrderStatus[]>
> = {
  [OrderStatus.CREATED]: [OrderStatus.CONFIRMED, OrderStatus.CANCELLED],
  [OrderStatus.CONFIRMED]: [OrderStatus.IN_PREPARATION, OrderStatus.CANCELLED],
  [OrderStatus.IN_PREPARATION]: [
    OrderStatus.OUT_FOR_DELIVERY,
    OrderStatus.CANCELLED,
  ],
  [OrderStatus.OUT_FOR_DELIVERY]: [OrderStatus.DELIVERED],
  [OrderStatus.DELIVERED]: [],
  [OrderStatus.CANCELLED]: [],
};

const ISO_DATE_TIME_PATTERN =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,9})?(?:Z|[+-]\d{2}:\d{2})$/;

function isRecord(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }

  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

function isValidTimestamp(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    ISO_DATE_TIME_PATTERN.test(value) &&
    Number.isFinite(Date.parse(value))
  );
}

export function isOrderStatus(value: unknown): value is OrderStatus {
  return (
    typeof value === 'string' &&
    (ORDER_STATUSES as readonly string[]).includes(value)
  );
}

export function isTerminalOrderStatus(status: OrderStatus): boolean {
  return TERMINAL_ORDER_STATUSES.includes(status);
}

export function getAllowedNextOrderStatuses(
  status: OrderStatus,
): readonly OrderStatus[] {
  return ORDER_STATUS_TRANSITIONS[status];
}

export function canTransitionOrderStatus(
  currentStatus: OrderStatus,
  nextStatus: OrderStatus,
): boolean {
  return ORDER_STATUS_TRANSITIONS[currentStatus].includes(nextStatus);
}

export function canApplyOrderStateVersion(
  currentVersion: number,
  incomingVersion: number,
): boolean {
  return (
    Number.isInteger(currentVersion) &&
    Number.isInteger(incomingVersion) &&
    incomingVersion > currentVersion
  );
}

export function createOrderState(input: OrderState): OrderState {
  return {
    orderId: input.orderId,
    status: input.status,
    version: input.version,
    updatedAt: input.updatedAt,
    lastEventId: input.lastEventId,
  };
}

export function isOrderState(input: unknown): input is OrderState {
  if (!isRecord(input)) {
    return false;
  }

  return (
    typeof input.orderId === 'string' &&
    input.orderId.trim().length > 0 &&
    isOrderStatus(input.status) &&
    typeof input.version === 'number' &&
    Number.isInteger(input.version) &&
    input.version >= 1 &&
    isValidTimestamp(input.updatedAt) &&
    typeof input.lastEventId === 'string' &&
    input.lastEventId.trim().length > 0
  );
}