import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

// Check if we're in development mode
const isDev = process.env.IS_DEV === 'true';

// Determine which database URL to use
const connectionString = isDev 
  ? process.env.DEV_DATABASE_URL 
  : process.env.JOBS_TABLE_DATABASE_URL;

// Check if the connection string is defined
if (!connectionString) {
  throw new Error(isDev 
    ? 'DEV_DATABASE_URL is not defined' 
    : 'JOBS_TABLE_DATABASE_URL is not defined'
  );
}

// For use in non-serverless environments (like migrations)
export const migrationClient = postgres(connectionString, { max: 1 });

// For query building
export const queryClient = postgres(connectionString, {
  max: 20,               // Increase max connections for higher concurrency
  idle_timeout: 30,      // Allow connections to remain idle longer
  connect_timeout: 15,   // Give more time to establish connections
  
  // Simple backoff function for connection retries
  // Exponential backoff with min 50ms, max 1000ms
  // Caps at 1 second
  backoff: (attemptNum) => Math.min(1000, 50 * Math.pow(2, attemptNum - 1))
});

// Create the Drizzle client
export const db = drizzle(queryClient, { schema });

// Export the schema for convenience
export { schema };

// Export all database methods
export * from './jobs';
export * from './apiKeys';
export * from './transactions'; 