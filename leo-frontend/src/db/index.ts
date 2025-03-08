import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

// Database connection string from environment variables
const connectionString = process.env.JOBS_TABLE_DATABASE_URL;

// Check if the connection string is defined
if (!connectionString) {
  throw new Error('JOBS_TABLE_DATABASE_URL is not defined');
}

// For use in non-serverless environments (like migrations)
export const migrationClient = postgres(connectionString, { max: 1 });

// For query building
export const queryClient = postgres(connectionString);

// Create the Drizzle client
export const db = drizzle(queryClient, { schema });

// Export the schema for convenience
export { schema }; 