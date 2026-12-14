import { InjectionToken } from '@angular/core';

/**
 * Configuración pública necesaria para establecer el canal realtime.
 * El navegador solamente recibe la URL del stream; nunca credenciales del broker.
 */
export interface RealtimeEndpointConfig {
  readonly streamUrl: string;
  readonly reconnectDelaysMs?: readonly number[];
  readonly maxReconnectDelayMs?: number;
}

export const DEFAULT_REALTIME_STREAM_URL =
  'http://localhost:3000/api/orders/stream';

export const REALTIME_STREAM_URL = DEFAULT_REALTIME_STREAM_URL;
export const ORDERS_STREAM_URL = DEFAULT_REALTIME_STREAM_URL;

export const REALTIME_RECONNECT_DELAYS_MS: readonly number[] = Object.freeze([
  1000, 2000, 5000, 10000
]);

export const RECONNECT_DELAYS_MS = REALTIME_RECONNECT_DELAYS_MS;
export const REALTIME_MAX_RECONNECT_DELAY_MS = 15000;
export const MAX_RECONNECT_DELAY_MS = REALTIME_MAX_RECONNECT_DELAY_MS;

export const DEFAULT_REALTIME_ENDPOINT_CONFIG: RealtimeEndpointConfig =
  Object.freeze({
    streamUrl: DEFAULT_REALTIME_STREAM_URL,
    reconnectDelaysMs: REALTIME_RECONNECT_DELAYS_MS,
    maxReconnectDelayMs: REALTIME_MAX_RECONNECT_DELAY_MS
  });

export const REALTIME_ENDPOINT_CONFIG =
  new InjectionToken<RealtimeEndpointConfig>('REALTIME_ENDPOINT_CONFIG', {
    providedIn: 'root',
    factory: () => DEFAULT_REALTIME_ENDPOINT_CONFIG
  });

export const REALTIME_CONFIG = REALTIME_ENDPOINT_CONFIG;