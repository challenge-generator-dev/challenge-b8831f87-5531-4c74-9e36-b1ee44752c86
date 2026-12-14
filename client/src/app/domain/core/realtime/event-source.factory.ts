import { Inject, Injectable } from '@angular/core';
import {
  REALTIME_ENDPOINT_CONFIG,
  RealtimeEndpointConfig
} from '../config/realtime-endpoint.config';

/**
 * Único punto del cliente autorizado para construir EventSource.
 * Centralizar su creación facilita sustituir el transporte en pruebas.
 */
@Injectable({ providedIn: 'root' })
export class EventSourceFactory {
  constructor(
    @Inject(REALTIME_ENDPOINT_CONFIG)
    private readonly endpointConfig: RealtimeEndpointConfig
  ) {}

  create(streamUrl?: string): EventSource {
    const targetUrl = this.normalizeUrl(
      streamUrl ?? this.endpointConfig.streamUrl
    );

    if (typeof EventSource === 'undefined') {
      throw new Error(
        'El navegador no dispone de EventSource para iniciar el canal realtime.'
      );
    }

    return new EventSource(targetUrl);
  }

  createConfigured(): EventSource {
    return this.create();
  }

  createEventSource(streamUrl?: string): EventSource {
    return this.create(streamUrl);
  }

  private normalizeUrl(streamUrl: string): string {
    const candidate = streamUrl.trim();

    if (!candidate) {
      throw new Error('La URL del stream de órdenes no puede estar vacía.');
    }

    let parsedUrl: URL;

    try {
      parsedUrl = new URL(candidate);
    } catch {
      throw new Error(`La URL del stream de órdenes no es válida: ${candidate}`);
    }

    if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
      throw new Error('El stream de órdenes debe usar HTTP o HTTPS.');
    }

    return parsedUrl.toString();
  }
}