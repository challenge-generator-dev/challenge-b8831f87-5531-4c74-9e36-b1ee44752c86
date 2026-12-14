// TODO(reto): archivo stubbeado; implementa los cuerpos.
import 'reflect-metadata';

import { Logger } from '@nestjs/common';
import { PATH_METADATA } from '@nestjs/common/constants';
import { NestFactory } from '@nestjs/core';

import { OrdersHttpController } from './adapters/inbound/http/orders-http.controller';
import { AppModule } from './app.module';
import { loadRuntimeConfig, type RuntimeConfig } from './config/runtime.config';

const logger = new Logger('Bootstrap');

function controllerDeclaresBareOrdersPath(): boolean {
  throw new Error('TODO(reto): controllerDeclaresBareOrdersPath');
}

function configureCors(app: Awaited<ReturnType<typeof NestFactory.create>>, config: RuntimeConfig): void {
  throw new Error('TODO(reto): configureCors');
}

async function bootstrap(): Promise<void> {
  const runtimeConfig = loadRuntimeConfig();
  const app = await NestFactory.create(AppModule, { bufferLogs: false });

  if (controllerDeclaresBareOrdersPath()) {
    app.setGlobalPrefix('api');
  }

  configureCors(app, runtimeConfig);
  app.enableShutdownHooks();

  for (const issue of runtimeConfig.issues) {
    logger.warn(`${issue.variable}: ${issue.message}`);
  }

  await app.listen(runtimeConfig.http.port, '0.0.0.0');

  logger.log(
    `API de órdenes escuchando en el puerto ${runtimeConfig.http.port} ` +
      `(entorno ${runtimeConfig.nodeEnv}).`,
  );
}

void bootstrap().catch((error: unknown) => {
  throw new Error('TODO(reto): bootstrap');
});