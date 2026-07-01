import { loadConfig } from '../config.js';
import { createDb } from './index.js';

const config = loadConfig();
createDb(config.databasePath);
console.log(`Database migrated at ${config.databasePath}`);
