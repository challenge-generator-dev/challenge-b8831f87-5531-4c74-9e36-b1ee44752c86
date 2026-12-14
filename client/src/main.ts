import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app/domain/app.component';
import { appConfig } from './app/app.config';

function describeBootstrapError(error: unknown): string {
  if (error instanceof Error) {
    return `${error.name}: ${error.message}`;
  }

  return typeof error === 'string'
    ? error
    : 'Unknown error while starting the orders application';
}

function reportBootstrapError(error: unknown): void {
  console.error(
    `[orders-realtime] Application bootstrap failed. ${describeBootstrapError(error)}`,
    error
  );
}

const applicationRoot = document.querySelector('app-root');

if (applicationRoot === null) {
  reportBootstrapError(
    new Error('The <app-root> host element is missing from index.html.')
  );
} else {
  void bootstrapApplication(AppComponent, appConfig).catch(
    reportBootstrapError
  );
}