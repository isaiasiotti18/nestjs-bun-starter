# NestJS + Bun Starter Template

Production-ready NestJS starter using **Bun as runtime**, with MikroORM, Swagger/HATEOAS, full observability stack (OpenTelemetry + Prometheus + Grafana + Loki + Pino).

---

## ⚠️ Bun Runtime — Known Caveats

| Area                                         | Status                                           |
| -------------------------------------------- | ------------------------------------------------ |
| `reflect-metadata` / decorators              | ✅ Works in Bun ≥ 1.1 (compiled JS via tsc)      |
| `bun run dist/main.js`                       | ✅ Stable                                        |
| `bun run src/main.ts` (dev)                  | ✅ Works — watch mode via `--watch`              |
| Auto OTel instrumentations (`require` hooks) | ⚠️ Partial — HTTP works, some libs may not patch |
| `@mikro-orm/postgresql` native bindings      | ✅ Works (uses `pg` driver)                      |

> **Strategy:** TypeScript is compiled via `tsc` to `dist/`. The compiled JavaScript is then executed by Bun in production. Development uses Bun's native TS runner (`bun --watch run src/main.ts`).

---

## 🗂 Project Structure

```
src/
├── infra/
│   ├── database/
│   │   └── database.config.ts
│   ├── http/
│   │   └── swagger.config.ts
│   ├── logging/
│   │   └── logger.config.ts
│   ├── observability/
│   │   ├── tracing.ts
│   │   └── metrics.module.ts
│   └── health/
│       ├── health.controller.ts
│       └── health.module.ts
│
├── shared/
│   ├── interceptors/
│   │   └── hateoas.interceptor.ts
│   ├── filters/
│   │   └── http-exception.filter.ts
│   ├── decorators/
│   │   └── hateoas-links.decorator.ts
│   └── dto/
│       └── hateoas-response.dto.ts
│
├── modules/
│   └── users/
│       └── ...
│
├── app.module.ts
└── main.ts
```

---

## 🚀 Getting Started

### Prerequisites

- [Bun](https://bun.sh/) ≥ 1.1
- [Docker](https://docker.com/) + Docker Compose v2

### 1. Install dependencies

```bash
bun install
```

### 2. Configure environment

```bash
cp .env.example .env
# Edit .env as needed
```

### 3. Start infrastructure only

```bash
docker compose up postgres loki prometheus grafana otel-collector -d
```

### 4. Run migrations

```bash
bun run migration:up
```

### 5. Start in dev mode (Bun watch)

```bash
bun start:dev
```

---

## 🐳 Full Docker Stack

```bash
# Build + start everything
docker compose up --build -d

# Tail logs
docker compose logs -f app

# Stop
docker compose down -v
```

---

## 📖 Endpoints

| URL                                      | Description           |
| ---------------------------------------- | --------------------- |
| `http://localhost:3000/api/v1/users`     | Users CRUD            |
| `http://localhost:3000/health`           | Full health check     |
| `http://localhost:3000/health/liveness`  | Liveness probe        |
| `http://localhost:3000/health/readiness` | Readiness probe       |
| `http://localhost:3000/metrics`          | Prometheus metrics    |
| `http://localhost:3000/docs`             | Swagger UI            |
| `http://localhost:9090`                  | Prometheus            |
| `http://localhost:3001`                  | Grafana (admin/admin) |
| `http://localhost:3100`                  | Loki                  |

---

## 🔗 HATEOAS

All resource endpoints return HAL-compliant responses:

```json
{
  "data": {
    "id": "uuid",
    "name": "John Doe",
    "username": "john_doe",
    "email": "john@example.com",
    "createdAt": "2024-01-01T00:00:00.000Z"
  },
  "_links": {
    "self": {
      "href": "http://localhost:3000/api/v1/users/uuid",
      "method": "GET"
    },
    "update": {
      "href": "http://localhost:3000/api/v1/users/uuid",
      "method": "PATCH"
    },
    "delete": {
      "href": "http://localhost:3000/api/v1/users/uuid",
      "method": "DELETE"
    },
    "collection": {
      "href": "http://localhost:3000/api/v1/users",
      "method": "GET"
    }
  }
}
```

Paginated collections include navigation links (`first`, `prev`, `next`, `last`).

### Usage

```typescript
@Get(':id')
@HateoasLinks([
  { rel: 'self',   path: '/v1/users/:id', method: 'GET'   },
  { rel: 'update', path: '/v1/users/:id', method: 'PATCH' },
])
findOne(@Param('id') id: string) {
  return this.usersService.findOne(id);
}
```

---

## 🗄 Database Migrations (MikroORM CLI)

```bash
# Create a new migration from entity diff
bun run migration:create

# Apply pending migrations
bun run migration:up

# Rollback last migration
bun run migration:down

# Drop all + re-run all migrations
bun run migration:fresh
```

---

## 📊 Observability

### OpenTelemetry

- Traces exported via OTLP HTTP to OTel Collector → forwarded to Loki/debug
- Metrics exported via OTLP HTTP (15s interval) → Prometheus via collector

### Prometheus

- App metrics scraped from `/metrics`
- Custom metrics: `http_requests_total`, `http_request_duration_seconds`, `db_queries_total`

### Loki + Pino

- Structured JSON logs via Pino
- `pino-loki` transport pushes logs to Loki in batches
- Pretty-print in dev (`LOG_PRETTY=true`)
- Sensitive fields auto-redacted (`authorization`, `password`)

### Grafana

- Pre-provisioned datasources (Prometheus + Loki)
- Pre-built dashboard: **NestJS Bun Starter — Overview**
- Access: `http://localhost:3001` → `admin / admin`

---

## 🏗 Adding a New Feature Module

```bash
# Replicate the users module pattern:
src/
└── your-feature/
    ├── entities/your-entity.entity.ts   # @Entity() with MikroORM decorators
    ├── dto/
    │   ├── create-your-entity.dto.ts
    │   ├── update-your-entity.dto.ts
    │   └── query-your-entity.dto.ts
    ├── your-feature.service.ts
    ├── your-feature.controller.ts       # @HateoasLinks([...]) on each action
    └── your-feature.module.ts           # MikroOrmModule.forFeature([YourEntity])
```

Then register the module in `app.module.ts`.
