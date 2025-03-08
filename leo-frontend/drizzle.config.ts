import type { Config } from 'drizzle-kit';
import * as dotenv from 'dotenv';
import { defineConfig } from 'drizzle-kit';

// Load environment variables
dotenv.config();

if (!process.env.JOBS_TABLE_DATABASE_URL) {
  throw new Error('JOBS_TABLE_DATABASE_URL is not defined');
}

export default defineConfig({
  schema: './src/db/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.JOBS_TABLE_DATABASE_URL,
  },
  // Customize table names (optional)
  tablesFilter: ['leo_*'],
  // Verbose output for debugging (optional)
  verbose: true,
  // Strict mode for type safety (optional)
  strict: true,
}); 