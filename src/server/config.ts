import path from 'node:path';

export type AppConfig = {
  appEnv: string;
  port: number;
  databasePath: string;
};

export function loadConfig(): AppConfig {
  const appEnv = process.env.APP_ENV ?? 'development';
  const port = Number(process.env.APP_PORT ?? '3001');
  const databasePathRaw = process.env.DATABASE_PATH ?? './data/schedule-scout.db';
  const databasePath =
    databasePathRaw === ':memory:'
      ? ':memory:'
      : path.resolve(process.cwd(), databasePathRaw);

  return { appEnv, port, databasePath };
}
