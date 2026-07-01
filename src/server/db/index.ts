import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import { migrate } from 'drizzle-orm/better-sqlite3/migrator';
import fs from 'node:fs';
import path from 'node:path';
import * as schema from './schema.js';

export function createDb(databasePath: string) {
  const dir = path.dirname(databasePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  const sqlite = new Database(databasePath);
  const db = drizzle(sqlite, { schema });

  migrate(db, { migrationsFolder: path.resolve(process.cwd(), 'drizzle') });

  return db;
}

export type AppDb = ReturnType<typeof createDb>;
