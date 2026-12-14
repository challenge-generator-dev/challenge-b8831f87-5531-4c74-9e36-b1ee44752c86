// src/acceptance/f1.test.ts
import { OrderStateStreamHub } from '../adapters/outbound/realtime/order-state-stream.hub';
import type { OrderState } from '../domain/models/order-state.model';

interface RecordingConnection {
  readonly chunks: string[];
  write(chunk: string): boolean;
  end(): void;
}

function createRecordingConnection(): RecordingConnection {
  const chunks: string[] = [];
  return {
    chunks,
    write(chunk: string): boolean {
      chunks.push(chunk);
      return true;
    },
    end(): void {
      // La conexión registra el cierre a través de la ausencia de nuevas escrituras.
    },
  };
}

function buildState(version: number, status: string): OrderState {
  return {
    orderId: 'ORD-1',
    status: status as OrderState['status'],
    version,
    updatedAt: '2025-01-01T10:00:00.000Z',
    lastEventId: `evt-${version}`,
  };
}

describe('Fase 1 - stream de estados de órdenes', () => {
  let hub: OrderStateStreamHub;

  beforeEach(() => {
    hub = new OrderStateStreamHub();
  });

  afterEach(() => {
    hub.onModuleDestroy();
  });

  it('entrega la instantánea vigente al conectar una nueva conexión', () => {
    const first = buildState(1, 'CREATED');
    hub.broadcast(first);

    const connection = createRecordingConnection();
    hub.register(connection);

    expect(connection.chunks).toEqual([`data: ${JSON.stringify(first)}\n\n`]);
    expect(hub.activeConnections).toBe(1);
  });

  it('difunde cada cambio de estado a las conexiones activas', () => {
    const connection = createRecordingConnection();
    hub.register(connection);

    const next = buildState(2, 'CONFIRMED');
    const delivered = hub.broadcast(next);

    expect(delivered).toBe(1);
    expect(connection.chunks).toContain(`data: ${JSON.stringify(next)}\n\n`);
  });

  it('deja de contar una conexión tras desconectarse', () => {
    const connection = createRecordingConnection();
    hub.register(connection);

    expect(hub.unregister(connection)).toBe(true);
    expect(hub.activeConnections).toBe(0);
    expect(hub.broadcast(buildState(3, 'IN_PREPARATION'))).toBe(0);
  });

  it('no entrega nada a una conexión ya desconectada y no afecta a las demás', () => {
    const closed = createRecordingConnection();
    const open = createRecordingConnection();
    hub.register(closed);
    hub.register(open);

    expect(hub.unregister(closed)).toBe(true);
    expect(hub.unregister(closed)).toBe(false);

    const next = buildState(4, 'OUT_FOR_DELIVERY');
    expect(hub.broadcast(next)).toBe(1);
    expect(open.chunks).toContain(`data: ${JSON.stringify(next)}\n\n`);
    expect(closed.chunks.some((chunk) => chunk.includes('"version":4'))).toBe(false);
  });
});