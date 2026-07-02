import './load-env.js';
import path from 'node:path';

export type AppConfig = {
  appEnv: string;
  port: number;
  databasePath: string;
  kahunaTenantName: string;
  airtableApiKey?: string;
  airtableBaseId?: string;
  airtableTableName?: string;
};

export function loadConfig(): AppConfig {
  const appEnv = process.env.APP_ENV ?? 'development';
  const port = Number(process.env.APP_PORT ?? '3001');
  const databasePathRaw = process.env.DATABASE_PATH ?? './data/schedule-scout.db';
  const databasePath =
    databasePathRaw === ':memory:' ? ':memory:' : path.resolve(process.cwd(), databasePathRaw);

  const airtableApiKey = process.env.AIRTABLE_API_KEY?.trim() || undefined;
  const airtableBaseId = process.env.AIRTABLE_BASE_ID?.trim() || undefined;
  const airtableTableName = process.env.AIRTABLE_TABLE_NAME?.trim() || undefined;

  return {
    appEnv,
    port,
    databasePath,
    kahunaTenantName: process.env.KAHUNA_TENANT_NAME?.trim() || 'Kahuna Events',
    airtableApiKey,
    airtableBaseId,
    airtableTableName,
  };
}
