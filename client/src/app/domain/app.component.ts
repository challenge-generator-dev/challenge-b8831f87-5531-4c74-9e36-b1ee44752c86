import { NgComponentOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, Type } from '@angular/core';
import { OrdersLiveComponent } from '../features/orders-live/orders-live.component';

@Component({
  selector: 'app-root',
  imports: [NgComponentOutlet],
  template: `
    <main class="orders-shell">
      <header class="orders-shell__header">
        <p class="orders-shell__eyebrow">Centro de operaciones</p>
        <h1>Estado de órdenes</h1>
        <p class="orders-shell__description">
          Seguimiento en tiempo real de la preparación y entrega de las órdenes.
        </p>
      </header>

      <section
        class="orders-shell__content"
        aria-label="Seguimiento de órdenes en tiempo real"
      >
        <ng-container [ngComponentOutlet]="ordersLiveComponent"></ng-container>
      </section>
    </main>
  `,
  styles: [
    `
      :host {
        display: block;
        min-height: 100dvh;
        background: #f4f7fb;
        color: #172033;
        font-family: Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      }

      .orders-shell {
        width: min(100% - 2rem, 72rem);
        margin: 0 auto;
        padding: 3rem 0;
      }

      .orders-shell__header {
        margin-bottom: 2rem;
      }

      .orders-shell__eyebrow {
        margin: 0 0 0.5rem;
        color: #3157c8;
        font-size: 0.75rem;
        font-weight: 700;
        letter-spacing: 0.12em;
        text-transform: uppercase;
      }

      h1 {
        margin: 0;
        font-size: clamp(2rem, 5vw, 3rem);
        line-height: 1.1;
      }

      .orders-shell__description {
        max-width: 42rem;
        margin: 0.75rem 0 0;
        color: #526079;
        line-height: 1.6;
      }

      .orders-shell__content {
        min-height: 18rem;
      }

      @media (max-width: 40rem) {
        .orders-shell {
          width: min(100% - 1.5rem, 72rem);
          padding: 2rem 0;
        }
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AppComponent {
  protected readonly ordersLiveComponent: Type<unknown> = OrdersLiveComponent;
}

export { AppComponent as App };
export default AppComponent;