import Fastify from 'fastify';
import cors from '@fastify/cors';
import { loadConfig } from './config.js';
import { createDb } from './db/index.js';
import { registerSourceRoutes } from './routes/sources.js';
import { registerSyncRoutes } from './routes/sync.js';

export async function buildApp() {
  const config = loadConfig();
  const db = createDb(config.databasePath);

  const app = Fastify({ logger: false });

  await app.register(cors, {
    origin: true,
  });

  app.get('/health', async () => ({
    status: 'ok' as const,
    app: 'schedule-scout',
    env: config.appEnv,
  }));

  await registerSourceRoutes(app, db);
  await registerSyncRoutes(app, config);

  return { app, config };
}
