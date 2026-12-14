import { OrderStateStreamHub } from '../adapters/outbound/realtime/order-state-stream.hub';
import { OrderState } from '../domain/models/order-state.model';

// Criterios de aceptación de la fase 2: lógica de negocio de proyección de estados.
// Las pruebas verifican la API pública del hub de difusión y del modelo de estado.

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

function buildState(overrides: Partial<OrderState> = {}): OrderState {
  return {
    orderId: 'order-1001',
    status: 'CREATED',
    version: 1,
    updatedAt: '2025-01-10T10:00:00.000Z',
    lastEventId: 'evt-1',
    ...overrides,
  } as OrderState;
}

describe('Fase 2 - Lógica de negocio de proyección de órdenes', () => {
  let hub: OrderStateStreamHub;

  beforeEach(() => {
    hub = new OrderStateStreamHub();
  });

  afterEach(() => {
    hub.onModuleDestroy();
  });

  it('actualiza el estado de una orden cuando llega una versión mayor', () => {
    const connection = createRecordingConnection();
    hub.register(connection);

    const confirmed = buildState({
      status: 'CONFIRMED',
      version: 2,
      lastEventId: 'evt-2',
      updatedAt: '2025-01-10T10:05:00.000Z',
    });
    hub.broadcast(confirmed);

    const latest = hub.getLatestState('order-1001');
    expect(latest).toBeDefined();
    expect(latest?.status).toBe('CONFIRMED');
    expect(latest?.version).toBe(2);
    expect(latest?.lastEventId).toBe('evt-2');
  });

  it('no sobrescribe el estado cuando llega una versión igual o menor', () => {
    const connection = createRecordingConnection();
    hub.register(connection);

    hub.broadcast(buildState({ status: 'IN_PREPARATION', version: 3, lastEventId: 'evt-3' }));
    const writesBefore = connection.chunks.length;

    hub.broadcast(buildState({ status: 'CONFIRMED', version: 2, lastEventId: 'evt-2' }));

    const latest = hub.getLatestState('order-1001');
    expect(latest?.status).toBe('IN_PREPARATION');
    expect(latest?.version).toBe(3);
    expect(connection.chunks.length).toBeGreaterThanOrEqual(writesBefore);
  });

  it('rechaza transiciones inválidas: una orden entregada no vuelve a estados previos', () => {
    const connection = createRecordingConnection();
    hub.register(connection);

    hub.broadcast(buildState({ status: 'DELIVERED', version: 5, lastEventId: 'evt-5' }));
    hub.broadcast(buildState({ status: 'CANCELLED', version: 6, lastEventId: 'evt-6' }));

    const latest = hub.getLatestState('order-1001');
    expect(latest?.status).toBe('DELIVERED');
    expect(latest?.version).toBe(5);
  });
});