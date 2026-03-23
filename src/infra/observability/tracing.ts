/**
 * IMPORTANT: This file MUST be imported before any other import in main.ts.
 * OpenTelemetry SDK must be initialized before NestJS bootstraps so all
 * auto-instrumentations patch require/import properly.
 *
 * Note: With Bun runtime, auto-instrumentations that rely on require() hooks
 * may not fully work. HTTP and manual spans work reliably.
 */
import { NodeSDK } from '@opentelemetry/sdk-node';
import { Resource } from '@opentelemetry/resources';
import { SEMRESATTRS_SERVICE_NAME, SEMRESATTRS_SERVICE_VERSION } from '@opentelemetry/semantic-conventions';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http';
import { OTLPMetricExporter } from '@opentelemetry/exporter-metrics-otlp-http';
import { PeriodicExportingMetricReader } from '@opentelemetry/sdk-metrics';
import { getNodeAutoInstrumentations } from '@opentelemetry/auto-instrumentations-node';
import { BatchSpanProcessor } from '@opentelemetry/sdk-trace-node';

const enabled = process.env.OTEL_ENABLED !== 'false';

let sdk: NodeSDK | null = null;

if (enabled) {
  const endpoint = process.env.OTEL_EXPORTER_OTLP_ENDPOINT ?? 'http://localhost:4318';
  const serviceName = process.env.OTEL_SERVICE_NAME ?? 'nestjs-bun-starter';
  const serviceVersion = process.env.OTEL_SERVICE_VERSION ?? '1.0.0';

  const resource = new Resource({
    [SEMRESATTRS_SERVICE_NAME]: serviceName,
    [SEMRESATTRS_SERVICE_VERSION]: serviceVersion,
    'runtime.name': 'bun',
    'runtime.version': process.versions.bun ?? 'unknown',
  });

  const traceExporter = new OTLPTraceExporter({
    url: `${endpoint}/v1/traces`,
  });

  const metricExporter = new OTLPMetricExporter({
    url: `${endpoint}/v1/metrics`,
  });

  sdk = new NodeSDK({
    resource,
    spanProcessor: new BatchSpanProcessor(traceExporter),
    metricReader: new PeriodicExportingMetricReader({
      exporter: metricExporter,
      exportIntervalMillis: 15_000,
    }),
    instrumentations: [
      getNodeAutoInstrumentations({
        '@opentelemetry/instrumentation-http': { enabled: true },
        '@opentelemetry/instrumentation-express': { enabled: true },
        // Bun note: pg instrumentation may have limited support
        '@opentelemetry/instrumentation-pg': { enabled: true },
        '@opentelemetry/instrumentation-fs': { enabled: false }, // too noisy
      }),
    ],
  });

  sdk.start();
  console.log(`[OTel] Tracing initialized → ${endpoint}`);

  process.on('SIGTERM', async () => {
    await sdk?.shutdown();
    console.log('[OTel] SDK shut down cleanly');
  });
}

export { sdk };
