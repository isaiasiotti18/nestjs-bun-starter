// MUST be first import — patches instrumentations before NestJS loads
import "./infra/observability/tracing";

import { NestFactory } from "@nestjs/core";
import { ValidationPipe, VersioningType } from "@nestjs/common";
import { Logger } from "nestjs-pino";
import { AppModule } from "./app.module";
import { setupSwagger } from "./infra/http/swagger.config";
import { HttpExceptionFilter } from "./shared/filters/http-exception.filter";

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });

  // Pino as global logger
  app.useLogger(app.get(Logger));

  // Global prefix and URI versioning
  app.setGlobalPrefix("api");
  app.enableVersioning({ type: VersioningType.URI, defaultVersion: "1" });

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  // Global exception filter
  app.useGlobalFilters(new HttpExceptionFilter());

  // CORS
  app.enableCors();

  // Swagger
  setupSwagger(app);

  const port = process.env.APP_PORT ?? 3000;
  await app.listen(port);

  console.log(`\n🚀 Application running on: http://localhost:${port}/api`);
  console.log(`📖 Swagger UI:             http://localhost:${port}/docs`);
  console.log(`📊 Metrics:                http://localhost:${port}/metrics\n`);
}

bootstrap();
