import { Params } from 'nestjs-pino';

const isPretty = process.env.LOG_PRETTY === 'true';
const lokiEnabled = process.env.LOKI_ENABLED === 'true';
const lokiHost = process.env.LOKI_HOST ?? 'http://localhost:3100';
const appName = process.env.APP_NAME ?? 'nestjs-bun-starter';
const appEnv = process.env.APP_ENV ?? 'development';

const targets: any[] = [];

if (isPretty) {
  targets.push({
    target: 'pino-pretty',
    level: process.env.LOG_LEVEL ?? 'info',
    options: {
      colorize: true,
      translateTime: 'SYS:standard',
      ignore: 'pid,hostname',
    },
  });
} else {
  targets.push({
    target: 'pino/file',
    level: process.env.LOG_LEVEL ?? 'info',
    options: { destination: 1 }, // stdout
  });
}

if (lokiEnabled) {
  targets.push({
    target: 'pino-loki',
    level: process.env.LOG_LEVEL ?? 'info',
    options: {
      host: lokiHost,
      labels: { app: appName, env: appEnv },
      batching: true,
      interval: 5,
    },
  });
}

export const loggerConfig: Params = {
  pinoHttp: {
    level: process.env.LOG_LEVEL ?? 'info',
    transport: { targets },
    redact: {
      paths: ['req.headers.authorization', 'req.body.password'],
      censor: '***',
    },
    customProps: () => ({
      service: appName,
      env: appEnv,
    }),
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url,
          query: req.query,
        };
      },
      res(res) {
        return { statusCode: res.statusCode };
      },
    },
  },
};
