import { OrderStateStreamHub } from '../adapters/outbound/realtime/order-state-stream.hub';
import { OrderState } from '../domain/models/order-state.model';

// Criterios de aceptación de la fase 3: rendimiento y entrega bajo volumen.
// Las pruebas son deterministas: no usan red, reloj real ni carga aleatoria.

interface RecordingConnection {
  readonly chunks: string[];
  write(chunk: string): boolean;
  end(): void;
  setHeader(name: string, value: string): void;
  writableEnded: boolean;
  destroyed: boolean;
  on(event: string, listener: (...args: unknown[]) => void): void;
}

function createRecordingConnection(): RecordingConnection {
  const chunks: string[] = [];
  const connection: RecordingConnection = {
    chunks,
    write(chunk: string): boolean {
      chunks.push(chunk);
      return true;
    },
    end(): void {
      connection.writableEnded = true;
    },
    setHeader(): void {
      return;
    },
    writableEnded: false,
    destroyed: false,
    on(): void {
      return;
    },
  };
  return connection;
}

function buildState(orderId: string, version: number): OrderState {
  return {
    orderId,
    status: 'CREATED',
    version,
    updatedAt: '2025-01-10T10:00:00.000Z',
    lastEventId: `evt-${orderId}-${version}`,
  } as OrderState;
}

describe('Fase 3 - Pruebas y optimización del servidor', () => {
  let hub: OrderStateStreamHub;

  beforeEach(() => {
    hub = new OrderStateStreamHub();
  });

  afterEach(() => {
    hub.onModuleDestroy();
  });

  it('mantiene un único estado por orden aunque lleguen muchos eventos', () => {
    const connection = createRecordingConnection();
    hub.register(connection);

    const total = 1000;
    for (let version = 1; version <= total; version++) {
      hub.broadcast(buildState('order-volume', version));
    }

    const latest = hub.getLatestState('order-volume');
    expect(latest?.version).toBe(total);
    expect(hub.getSnapshot('order-volume')).toHaveLength(1);
  });

  it('difunde cada cambio a todas las conexiones activas sin perder mensajes', () => {
    const first = createRecordingConnection();
    const second = createRecordingConnection();
    hub.register(first);
    hub.register(second);

    const delivered = hub.broadcast(buildState('order-fanout', 1));

    expect(delivered).toBeGreaterThanOrEqual(2);
    expect(first.chunks.join('')).toContain('order-fanout');
    expect(second.chunks.join('')).toContain('order-fanout');
  });

  it('libera las conexiones cerradas y reporta el conteo activo correcto', () => {
    const connection = createRecordingConnection();
    const id = hub.register(connection);
    expect(hub.getActiveConnections()).toBeGreaterThanOrEqual(1);

    hub.unregister(id);

    expect(hub.hasConnection(id)).toBe(false);
    expect(hub.getConnectionCount()).toBe(0);
  });
});