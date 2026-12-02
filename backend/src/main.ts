import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { AppConfig, CONFIG } from './app.config.provider';
import { setupApp } from './app.setup';
import { createLogger } from './logger/create-logger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    bufferLogs: true,
  });
  const config = app.get<AppConfig>(CONFIG);
  app.useLogger(createLogger(config.logger));
  setupApp(app);
  await app.listen(config.port);
}
bootstrap();
