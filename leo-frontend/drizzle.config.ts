import type { Config } from 'drizzle-kit';
import * as dotenv from 'dotenv';
import { defineConfig } from 'drizzle-kit';

// Load environment variables
dotenv.config();

// Check if we're in development mode
const isDev = process.env.IS_DEV === 'true';

// Determine which database URL to use
const databaseUrl = isDev 
  ? process.env.DEV_DATABASE_URL 
  : process.env.JOBS_TABLE_DATABASE_URL;

if (!databaseUrl) {
  throw new Error(isDev 
    ? 'DEV_DATABASE_URL is not defined' 
    : 'JOBS_TABLE_DATABASE_URL is not defined'
  );
}

export default defineConfig({
  schema: './src/db/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    url: databaseUrl,
  },
  // Customize table names (optional)
  tablesFilter: ['leo_*'],
  // Verbose output for debugging (optional)
  verbose: true,
  // Strict mode for type safety (optional)
  strict: true,
  schemaFilter: ["public"]
}); 