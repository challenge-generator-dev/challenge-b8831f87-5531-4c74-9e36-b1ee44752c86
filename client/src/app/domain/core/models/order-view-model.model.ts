import {
  ConnectionState,
  connectionStateLabel
} from './connection-state.model';
import {
  OrderState,
  isTerminalOrderStatus,
  orderStatusLabel
} from './order-state.model';

/**
 * Estado listo para presentar. La vista no necesita conocer reglas de
 * versionado, transición ni reconexión para renderizar una orden.
 */
export interface OrderViewModel {
  readonly order: OrderState | null;
  readonly connectionState: ConnectionState;
  readonly connection?: ConnectionState;
  readonly statusLabel?: string;
  readonly orderStatusLabel?: string;
  readonly connectionLabel?: string;
  readonly connectionMessage?: string;
  readonly isTerminal?: boolean;
  readonly terminal?: boolean;
  readonly errorMessage?: string | null;
  readonly lastError?: string | null;
}

export interface OrderLiveViewModel extends OrderViewModel {}

export type OrdersLiveViewModel = OrderViewModel;
export type OrderLiveViewState = OrderViewModel;

export function createOrderViewModel(
  order: OrderState | null,
  connectionState: ConnectionState,
  errorMessage: string | null = null
): OrderLiveViewModel {
  const statusLabel = order
    ? orderStatusLabel(order.status)
    : 'SIN ORDEN SELECCIONADA';
  const connectionLabel = connectionStateLabel(connectionState);
  const terminal = order ? isTerminalOrderStatus(order.status) : false;

  return {
    order,
    connectionState,
    connection: connectionState,
    statusLabel,
    orderStatusLabel: statusLabel,
    connectionLabel,
    connectionMessage: connectionLabel,
    isTerminal: terminal,
    terminal,
    errorMessage,
    lastError: errorMessage
  };
}