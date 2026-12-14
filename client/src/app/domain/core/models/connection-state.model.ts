/**
 * Situación observable del canal realtime. "open" y "closed" se conservan
 * como alias de los estados equivalentes usados por la API EventSource.
 */
export type ConnectionState =
  | 'idle'
  | 'connecting'
  | 'connected'
  | 'open'
  | 'reconnecting'
  | 'disconnected'
  | 'closed'
  | 'error';

export type RealtimeConnectionState = ConnectionState;
export type RealtimeConnectionStatus = ConnectionState;

export const CONNECTION_STATES = {
  IDLE: 'idle',
  CONNECTING: 'connecting',
  CONNECTED: 'connected',
  OPEN: 'open',
  RECONNECTING: 'reconnecting',
  DISCONNECTED: 'disconnected',
  CLOSED: 'closed',
  ERROR: 'error'
} as const satisfies Record<string, ConnectionState>;

export const INITIAL_CONNECTION_STATE: ConnectionState = 'connecting';
export const DEFAULT_CONNECTION_STATE = INITIAL_CONNECTION_STATE;

export const CONNECTION_STATE_LABELS: Readonly<Record<ConnectionState, string>> =
  Object.freeze({
    idle: 'Sin iniciar',
    connecting: 'Conectando',
    connected: 'Conectado',
    open: 'Conectado',
    reconnecting: 'Reconectando',
    disconnected: 'Desconectado',
    closed: 'Desconectado',
    error: 'Error de conexión'
  });

export function connectionStateLabel(
  state: ConnectionState | null | undefined
): string {
  return state ? CONNECTION_STATE_LABELS[state] : 'Sin conexión';
}

export function isConnectionActive(
  state: ConnectionState | null | undefined
): boolean {
  return state === 'connected' || state === 'open';
}

export function isConnectionRecovering(
  state: ConnectionState | null | undefined
): boolean {
  return state === 'connecting' || state === 'reconnecting';
}

export function isConnectionUnavailable(
  state: ConnectionState | null | undefined
): boolean {
  return (
    state === 'disconnected' ||
    state === 'closed' ||
    state === 'error'
  );
}