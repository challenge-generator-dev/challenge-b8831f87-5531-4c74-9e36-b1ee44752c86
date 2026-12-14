import type { Provider } from '@angular/core';

import { OrderLiveViewPort } from '../../domain/core/ports/order-live-view.port';
import { RealtimeEventsPort } from '../../domain/core/ports/realtime-events.port';
import { RealtimeEventsAdapter } from '../../domain/core/realtime/realtime-events.adapter';
import { OrderLiveViewAdapter } from './order-live-view.adapter';

/**
 * Composición de la funcionalidad: cada puerto queda enlazado con una única
 * instancia de su adaptador para que la vista, el estado y el canal realtime
 * compartan el mismo ciclo de vida dentro del inyector de la aplicación.
 */
export const ORDERS_LIVE_PROVIDERS: Provider[] = [
  RealtimeEventsAdapter,
  OrderLiveViewAdapter,
  {
    provide: RealtimeEventsPort,
    useExisting: RealtimeEventsAdapter
  },
  {
    provide: OrderLiveViewPort,
    useExisting: OrderLiveViewAdapter
  }
];

export const ordersLiveProviders: Provider[] = ORDERS_LIVE_PROVIDERS;

export const ordersLiveFeatureProviders: Provider[] = ORDERS_LIVE_PROVIDERS;

export function provideOrdersLive(): Provider[] {
  return [...ORDERS_LIVE_PROVIDERS];
}

export default ORDERS_LIVE_PROVIDERS;