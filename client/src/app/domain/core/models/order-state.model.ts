/**
 * Estados conocidos del ciclo de vida de una orden. Se conserva una salida
 * abierta para que un estado nuevo del servidor no invalide toda la vista.
 */
export type KnownOrderStatus =
  | 'CREATED'
  | 'CONFIRMED'
  | 'IN_PREPARATION'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'CANCELLED';

export type OrderStatus = KnownOrderStatus | (string & {});

export interface OrderState {
  readonly orderId: string;
  readonly status: OrderStatus;
  readonly version: number;
  readonly updatedAt: string;
  readonly lastEventId: string;
}

export const ORDER_STATUS = {
  CREATED: 'CREATED',
  CONFIRMED: 'CONFIRMED',
  IN_PREPARATION: 'IN_PREPARATION',
  OUT_FOR_DELIVERY: 'OUT_FOR_DELIVERY',
  DELIVERED: 'DELIVERED',
  CANCELLED: 'CANCELLED'
} as const;

export const ORDER_STATUS_LABELS: Readonly<Record<string, string>> =
  Object.freeze({
    CREATED: 'CREADA',
    CONFIRMED: 'CONFIRMADA',
    IN_PREPARATION: 'EN PREPARACIÓN',
    PREPARING: 'EN PREPARACIÓN',
    OUT_FOR_DELIVERY: 'EN CAMINO',
    IN_TRANSIT: 'EN CAMINO',
    DELIVERED: 'ENTREGADA',
    CANCELLED: 'CANCELADA',
    CANCELED: 'CANCELADA'
  });

export const TERMINAL_ORDER_STATUSES: readonly string[] = Object.freeze([
  ORDER_STATUS.DELIVERED,
  ORDER_STATUS.CANCELLED
]);

export const TERMINAL_ORDER_STATUS_SET: ReadonlySet<string> = new Set(
  TERMINAL_ORDER_STATUSES
);

export function orderStatusLabel(status: string | null | undefined): string {
  const normalized = status?.trim().toUpperCase();

  if (!normalized) {
    return 'SIN ESTADO';
  }

  return ORDER_STATUS_LABELS[normalized] ?? status!.trim();
}

export const getOrderStateLabel = orderStatusLabel;

export function isTerminalOrderStatus(
  status: string | null | undefined
): boolean {
  const normalized = status?.trim().toUpperCase();
  return normalized ? TERMINAL_ORDER_STATUS_SET.has(normalized) : false;
}

export function isOrderState(value: unknown): value is OrderState {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;

  return (
    typeof candidate['orderId'] === 'string' &&
    candidate['orderId'].length > 0 &&
    typeof candidate['status'] === 'string' &&
    candidate['status'].length > 0 &&
    typeof candidate['version'] === 'number' &&
    Number.isFinite(candidate['version']) &&
    typeof candidate['updatedAt'] === 'string' &&
    typeof candidate['lastEventId'] === 'string'
  );
}