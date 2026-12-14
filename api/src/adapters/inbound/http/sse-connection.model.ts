// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { randomUUID } from 'node:crypto';

import type { OrderState } from '../../../domain/models/order-state.model';

/**
 * Modelos del canal SSE de estados de órdenes.
 *
 * El adaptador mantiene una conexión HTTP abierta por cliente y escribe
 * mensajes con el formato text/event-stream. La proyección sólo entrega
 * estados inmutables y nunca conoce detalles del transporte.
 */

export const SSE_CONTENT_TYPE = 'text/event-stream; charset=utf-8';
export const SSE_CACHE_CONTROL = 'no-cache, no-transform';
export const SSE_CONNECTION_HEADER = 'keep-alive';
export const SSE_ACCEL_BUFFERING_HEADER = 'no';
export const SSE_DEFAULT_RETRY_MS = 3000;
export const SSE_DEFAULT_HEARTBEAT_INTERVAL_MS = 15000;
export const SSE_HEARTBEAT_COMMENT = ': heartbeat';
export const SSE_ORDER_STATE_EVENT = 'order-state';
export const SSE_SNAPSHOT_EVENT = 'snapshot';

export type SseHeaders = Record<string, string>;

export const SSE_DEFAULT_HEADERS: Readonly<SseHeaders> = Object.freeze({
  'Content-Type': SSE_CONTENT_TYPE,
  'Cache-Control': SSE_CACHE_CONTROL,
  Connection: SSE_CONNECTION_HEADER,
  'X-Accel-Buffering': SSE_ACCEL_BUFFERING_HEADER,
});

export interface SseMessage<T = unknown> {
  readonly data: T;
  readonly id?: string;
  readonly event?: string;
  readonly type?: string;
  readonly retry?: number;
}

export type ServerSentEvent<T = unknown> = SseMessage<T>;

export interface OrderStateStreamMessage {
  readonly id: string;
  readonly event: string;
  readonly data: OrderState;
  readonly retry: number;
}

export type SseOrderStateMessage = OrderStateStreamMessage;

export interface OrderStateSnapshot {
  readonly states: readonly OrderState[];
  readonly generatedAt: string;
}

export interface SseConnectionRequest {
  readonly headers: Readonly<Record<string, string | string[] | undefined>>;
  readonly query?: Readonly<Record<string, unknown>>;
  readonly remoteAddress?: string;
  readonly lastEventId?: string;
}

export interface OrderStateStreamFilter {
  readonly orderId?: string;
  readonly statuses?: readonly OrderState['status'][];
  readonly sinceVersion?: number;
}

export type SseOrderStateFilter = OrderStateStreamFilter;

export interface SseResponseLike {
  setHeader(name: string, value: string): unknown;
  write(chunk: string): boolean;
  end(): unknown;
  flushHeaders?(): void;
  on?(event: 'close', listener: () => void): unknown;
  once?(event: 'close', listener: () => void): unknown;
  off?(event: 'close', listener: () => void): unknown;
  removeListener?(
    event: string,
    listener: (...args: unknown[]) => void,
  ): unknown;
  writableEnded?: boolean;
  destroyed?: boolean;
}

export interface SseConnection {
  readonly id: string;
  readonly response: SseResponseLike;
  readonly request: SseConnectionRequest;
  readonly filter: OrderStateStreamFilter;
  readonly connectedAt: string;
  readonly retryMs: number;
  readonly heartbeatIntervalMs: number;
  readonly orderId?: string;
  lastActivityAt: string;
  closed: boolean;
  heartbeatTimer?: ReturnType<typeof setInterval>;
  send?: (message: SseMessage) => boolean;
  close?: () => void;
}

export type SseClient = SseConnection;
export type SseConnectionModel = SseConnection;

export interface CreateSseConnectionInput {
  readonly id?: string;
  readonly response: SseResponseLike;
  readonly request?: SseConnectionRequest;
  readonly filter?: OrderStateStreamFilter;
  readonly retryMs?: number;
  readonly heartbeatIntervalMs?: number;
  readonly now?: Date;
}

export type SseConnectionOptions = CreateSseConnectionInput;

export interface SseMessageEvent<T = unknown> {
  readonly data: T;
  readonly id?: string;
  readonly type?: string;
  readonly retry?: number;
}

function sanitizeSseField(value: string): string {
  throw new Error('TODO(reto): sanitizeSseField');
}

function isSseResponseClosed(response: SseResponseLike): boolean {
  throw new Error('TODO(reto): isSseResponseClosed');
}

export function createSseConnectionId(): string {
  return `sse-${randomUUID()}`;
}

export function createSseHeaders(
  overrides: Readonly<Record<string, string>> = {},
): SseHeaders {
  return {
    ...SSE_DEFAULT_HEADERS,
    ...overrides,
  };
}

export function createSseConnection(
  input: CreateSseConnectionInput,
): SseConnection {
  throw new Error('TODO(reto): createSseConnection');
}

export function serializeSseMessage<T>(message: SseMessage<T>): string {
  throw new Error('TODO(reto): serializeSseMessage');
}

export function formatSseComment(comment: string): string {
  throw new Error('TODO(reto): formatSseComment');
}

export function createHeartbeatSseComment(): string {
  return formatSseComment(SSE_HEARTBEAT_COMMENT);
}

export function createOrderStateSseMessage(
  state: OrderState,
  eventId?: string,
): OrderStateStreamMessage {
  throw new Error('TODO(reto): createOrderStateSseMessage');
}

export function toSseMessageEvent(
  state: OrderState,
  eventId?: string,
): SseMessageEvent<OrderState> {
  throw new Error('TODO(reto): toSseMessageEvent');
}

export function createOrderStateSnapshot(
  states: readonly OrderState[],
  now: Date = new Date(),
): OrderStateSnapshot {
  return Object.freeze({
    states: Object.freeze(states.map((state) => ({ ...state }))),
    generatedAt: now.toISOString(),
  });
}

export function writeSseMessage<T>(
  response: SseResponseLike,
  message: SseMessage<T>,
): boolean {
  throw new Error('TODO(reto): writeSseMessage');
}

export function writeSseHeartbeat(response: SseResponseLike): boolean {
  if (isSseResponseClosed(response)) {
    return false;
  }

  return response.write(createHeartbeatSseComment());
}

export function isSseConnectionOpen(connection: SseConnection): boolean {
  return !connection.closed && !isSseResponseClosed(connection.response);
}

export function touchSseConnection(
  connection: SseConnection,
  now: Date = new Date(),
): void {
  connection.lastActivityAt = now.toISOString();
}

export function writeOrderStateToSseConnection(
  connection: SseConnection,
  state: OrderState,
  eventId?: string,
): boolean {
  throw new Error('TODO(reto): writeOrderStateToSseConnection');
}

export function closeSseConnection(connection: SseConnection): void {
  throw new Error('TODO(reto): closeSseConnection');
}

export function matchesOrderStateFilter(
  state: OrderState,
  filter: OrderStateStreamFilter = {},
): boolean {
  throw new Error('TODO(reto): matchesOrderStateFilter');
}

export function resolveLastEventId(
  headers: Readonly<Record<string, string | string[] | undefined>> = {},
  query: Readonly<Record<string, unknown>> = {},
): string | undefined {
  throw new Error('TODO(reto): resolveLastEventId');
}