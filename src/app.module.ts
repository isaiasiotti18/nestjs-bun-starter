import { Module } from "@nestjs/common";
import { APP_INTERCEPTOR } from "@nestjs/core";
import { MikroOrmModule } from "@mikro-orm/nestjs";
import { LoggerModule } from "nestjs-pino";

import { databaseConfig } from "./infra/db/database.config";
import { loggerConfig } from "./infra/logging/logger.config";
import { UsersModule } from "./modules/users/users.module";
import { HealthModule } from "./infra/health/health.module";
import { MetricsModule } from "./infra/observability/metrics.module";
import { HateoasInterceptor } from "./shared/interceptors/hateoas.interceptor";

@Module({
  imports: [
    // Logger (Pino + Loki transport)
    LoggerModule.forRoot(loggerConfig),

    // ORM
    MikroOrmModule.forRoot(databaseConfig()),

    // Feature modules
    UsersModule,
    HealthModule,
    MetricsModule,
  ],
  providers: [
    // HateoasInterceptor registered globally so Reflector is injected correctly
    {
      provide: APP_INTERCEPTOR,
      useClass: HateoasInterceptor,
    },
  ],
})
export class AppModule {}
