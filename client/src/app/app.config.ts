import {
  ApplicationConfig,
  provideZonelessChangeDetection
} from '@angular/core';
import {
  DEFAULT_REALTIME_ENDPOINT_CONFIG,
  REALTIME_ENDPOINT_CONFIG
} from './domain/core/config/realtime-endpoint.config';
import { RealtimeClient } from './domain/core/realtime/realtime-client';
import { RealtimeEventsAdapter } from './domain/core/realtime/realtime-events.adapter';
import { OrdersLiveService } from './domain/core/state/orders-live.service';
import { OrderLiveViewAdapter } from './features/orders-live/order-live-view.adapter';

/**
 * Composición raíz del cliente: el navegador solamente recibe la URL pública
 * del stream y los adaptadores que conectan el transporte con la vista.
 */
export const appConfig: ApplicationConfig = {
  providers: [
    provideZonelessChangeDetection(),
    {
      provide: REALTIME_ENDPOINT_CONFIG,
      useValue: DEFAULT_REALTIME_ENDPOINT_CONFIG
    },
    RealtimeClient,
    RealtimeEventsAdapter,
    OrdersLiveService,
    OrderLiveViewAdapter
  ]
};