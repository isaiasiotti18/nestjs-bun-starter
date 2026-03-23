# ─── Stage 1: deps ───────────────────────────────────────────────────────────
FROM oven/bun:1.2-alpine AS deps

WORKDIR /app

COPY package.json bun.lock* ./
RUN bun install --frozen-lockfile --production=false

# ─── Stage 2: build (tsc) ────────────────────────────────────────────────────
FROM deps AS builder

COPY tsconfig*.json ./
COPY mikro-orm.config.ts ./
COPY src ./src

# Compile TypeScript → dist/
RUN bun run build

# ─── Stage 3: production runner ──────────────────────────────────────────────
FROM oven/bun:1.2-alpine AS runner

RUN addgroup --system --gid 1001 nodejs \
 && adduser  --system --uid 1001 nestjs

WORKDIR /app

# Only copy production artifacts
COPY --from=builder --chown=nestjs:nodejs /app/dist ./dist
COPY --from=builder --chown=nestjs:nodejs /app/node_modules ./node_modules
COPY --chown=nestjs:nodejs package.json ./

# Bun note: running compiled JS avoids decorator/reflect-metadata edge cases
ENV NODE_ENV=production

USER nestjs

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD wget -qO- http://localhost:3000/health/liveness || exit 1

CMD ["bun", "run", "dist/main.js"]
