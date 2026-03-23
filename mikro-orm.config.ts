import { defineConfig } from "@mikro-orm/postgresql";
import { Migrator } from "@mikro-orm/migrations";
import { User } from "./src/modules/users/entities/user.entity";

export default defineConfig({
  host: process.env.DB_HOST ?? "localhost",
  port: Number(process.env.DB_PORT ?? 5432),
  dbName: process.env.DB_NAME ?? "nestjs_starter",
  user: process.env.DB_USER ?? "postgres",
  password: process.env.DB_PASSWORD ?? "postgres",
  entities: [User],
  migrations: {
    path: "./src/migrations",
    glob: "!(*.d).{js,ts}",
    transactional: true,
    allOrNothing: true,
    snapshot: true,
  },
  extensions: [Migrator],
  debug: process.env.DB_DEBUG === "true",
});
