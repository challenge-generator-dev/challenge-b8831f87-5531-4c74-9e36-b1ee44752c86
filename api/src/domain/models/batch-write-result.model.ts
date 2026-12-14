// TODO(reto): archivo stubbeado; implementa los cuerpos.
import type { OrderEvent } from './order-event.model';
import type { OrderState } from './order-state.model';

/**
 * Resultado de aplicar una escritura o un lote de eventos sobre el estado de
 * las órdenes. El dominio sólo observa estados y eventos: no conoce Kafka ni
 * el mecanismo concreto de persistencia.
 */

export type OrderWriteEntryStatus =
  | 'APPLIED'
  | 'DUPLICATE_EVENT'
  | 'STALE_VERSION'
  | 'INVALID_TRANSITION'
  | 'INVALID_EVENT'
  | 'WRITE_FAILED';

export type BatchWriteEntryStatus = OrderWriteEntryStatus;

export interface OrderWriteEntryResult {
  readonly orderId: string;
  readonly eventId: string;
  readonly status: OrderWriteEntryStatus;
  readonly applied: boolean;
  readonly previousState: OrderState | null;
  readonly currentState: OrderState | null;
  readonly reason: string | null;
  readonly error: Error | null;
  readonly event?: OrderEvent;
}

export type BatchWriteEntryResult = OrderWriteEntryResult;

export interface CreateOrderWriteEntryInput {
  readonly orderId: string;
  readonly eventId: string;
  readonly status: OrderWriteEntryStatus;
  readonly previousState?: OrderState | null;
  readonly currentState?: OrderState | null;
  readonly reason?: string;
  readonly error?: unknown;
  readonly event?: OrderEvent;
}

export interface BatchWriteResult {
  readonly entries: readonly OrderWriteEntryResult[];
  readonly appliedEntries: readonly OrderWriteEntryResult[];
  readonly skippedEntries: readonly OrderWriteEntryResult[];
  readonly failedEntries: readonly OrderWriteEntryResult[];
  readonly appliedStates: readonly OrderState[];
  readonly orderIds: readonly string[];
  readonly appliedCount: number;
  readonly skippedCount: number;
  readonly failedCount: number;
  readonly hasChanges: boolean;
  readonly committed: boolean;
  readonly rolledBack: boolean;
  readonly success: boolean;
}

export type OrderBatchWriteResult = BatchWriteResult;

export interface BatchWriteResultOptions {
  readonly committed?: boolean;
  readonly rolledBack?: boolean;
}

export interface BatchWriteSummary {
  readonly total: number;
  readonly applied: number;
  readonly skipped: number;
  readonly failed: number;
  readonly orderIds: readonly string[];
  readonly hasChanges: boolean;
  readonly committed: boolean;
  readonly rolledBack: boolean;
  readonly success: boolean;
}

function normalizeError(error: unknown): Error | null {
  throw new Error('TODO(reto): normalizeError');
}

function isPresentState(state: OrderState | null): state is OrderState {
  throw new Error('TODO(reto): isPresentState');
}

export function isSkippedOrderWriteStatus(
  status: OrderWriteEntryStatus,
): boolean {
  throw new Error('TODO(reto): isSkippedOrderWriteStatus');
}

export function isFailedOrderWriteStatus(
  status: OrderWriteEntryStatus,
): boolean {
  throw new Error('TODO(reto): isFailedOrderWriteStatus');
}

export function createOrderWriteEntryResult(
  input: CreateOrderWriteEntryInput,
): OrderWriteEntryResult {
  throw new Error('TODO(reto): createOrderWriteEntryResult');
}

export function createBatchWriteResult(
  entries: readonly OrderWriteEntryResult[],
  options: BatchWriteResultOptions = {},
): BatchWriteResult {
  throw new Error('TODO(reto): createBatchWriteResult');
}

export function emptyBatchWriteResult(): BatchWriteResult {
  throw new Error('TODO(reto): emptyBatchWriteResult');
}

export function mergeBatchWriteResults(
  ...results: readonly BatchWriteResult[]
): BatchWriteResult {
  if (results.length === 0) {
    return emptyBatchWriteResult();
  }

  const rolledBack = results.some((result) => result.rolledBack);
  return createBatchWriteResult(
    results.flatMap((result) => result.entries),
    {
      committed: results.every((result) => result.committed),
      rolledBack,
    },
  );
}

export function summarizeBatchWriteResult(
  result: BatchWriteResult,
): BatchWriteSummary {
  throw new Error('TODO(reto): summarizeBatchWriteResult');
}

export function hasAppliedOrderWrites(result: BatchWriteResult): boolean {
  return !result.rolledBack && result.appliedCount > 0;
}