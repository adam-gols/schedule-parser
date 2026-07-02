import { existsSync } from 'node:fs';
import { loadEnvFile } from 'node:process';
import path from 'node:path';

const envPath = path.resolve(process.cwd(), '.env');

if (existsSync(envPath)) {
  try {
    loadEnvFile(envPath);
  } catch {
    // Mount may be unavailable outside an authorized session.
  }
}
