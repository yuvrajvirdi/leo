# Migrating from Supabase to Drizzle ORM

This guide provides instructions on how to transition your database operations from Supabase's client to Drizzle ORM.

## Key Differences

| Supabase | Drizzle ORM |
|----------|-------------|
| `supabase.from('table_name')` | `db.select().from(tableName)` |
| `supabase.from('table').select('*')` | `db.select().from(table)` |
| `supabase.from('table').select('col1, col2')` | `db.select({ col1: table.col1, col2: table.col2 }).from(table)` |
| `.eq('column', value)` | `.where(eq(table.column, value))` |
| `.insert([{ col1: val1 }])` | `.insert(table).values({ col1: val1 })` |
| `.update({ col1: val1 })` | `.update(table).set({ col1: val1 })` |
| `.delete()` | `.delete(table)` |
| `.single()` | `.limit(1)` then extract first result |
| `{ data, error }` pattern | Use try/catch or our utility functions |

## Step-by-Step Migration

### 1. Import Required Dependencies

```typescript
// Import the db client
import { db } from '@/db';

// Import your schema tables
import { jobs, apiKeys } from '@/db/schema';

// Import Drizzle operators
import { eq, and, or, desc, asc, sql } from 'drizzle-orm';
```

### 2. Convert SELECT Queries

#### Supabase:
```typescript
const { data, error } = await supabase
  .from('leo_jobs')
  .select('*')
  .eq('user_id', userId);
```

#### Drizzle:
```typescript
const jobsData = await db.select()
  .from(jobs)
  .where(eq(jobs.userId, userId));
```

### 3. Convert INSERT Operations

#### Supabase:
```typescript
const { data, error } = await supabase
  .from('leo_jobs')
  .insert([{ 
    job_id: 'job123', 
    user_id: userId,
    job_type: 'crawl'
  }])
  .select();
```

#### Drizzle:
```typescript
const newJobs = await db.insert(jobs)
  .values({
    jobId: 'job123',
    userId: userId,
    jobType: 'crawl'
  })
  .returning();
```

### 4. Convert UPDATE Operations

#### Supabase:
```typescript
const { data, error } = await supabase
  .from('leo_jobs')
  .update({ job_type: 'llm_optimize' })
  .eq('id', jobId);
```

#### Drizzle:
```typescript
const updatedJobs = await db.update(jobs)
  .set({ 
    jobType: 'llm_optimize',
    updatedAt: new Date() // Remember to update timestamps manually
  })
  .where(eq(jobs.id, jobId))
  .returning();
```

### 5. Convert DELETE Operations

#### Supabase:
```typescript
const { error } = await supabase
  .from('leo_jobs')
  .delete()
  .eq('id', jobId);
```

#### Drizzle:
```typescript
await db.delete(jobs)
  .where(eq(jobs.id, jobId));
```

### 6. Handling Multiple Conditions

#### Supabase:
```typescript
const { data, error } = await supabase
  .from('leo_jobs')
  .select('*')
  .eq('user_id', userId)
  .eq('job_type', 'crawl');
```

#### Drizzle:
```typescript
const jobsData = await db.select()
  .from(jobs)
  .where(
    and(
      eq(jobs.userId, userId),
      eq(jobs.jobType, 'crawl')
    )
  );
```

### 7. Transactions

Drizzle provides a powerful transaction API that Supabase client doesn't have:

```typescript
await db.transaction(async (tx) => {
  // Create the API key
  const [apiKey] = await tx.insert(apiKeys)
    .values({
      userId,
      keyType: 'openai',
      encryptedKey
    })
    .returning();
  
  // Create the job
  const [job] = await tx.insert(jobs)
    .values({
      jobId,
      userId,
      jobType: 'llm_optimize'
    })
    .returning();
  
  return { apiKey, job };
});
```

### 8. Gradual Migration Strategy

If you want to gradually migrate, you can use our utility functions to maintain the Supabase-style response format:

```typescript
import { withSupabaseFormat, getSingleRecord } from '@/db/utils';

// This will return { data, error } like Supabase
const { data, error } = await withSupabaseFormat(
  db.select()
    .from(jobs)
    .where(eq(jobs.id, jobId))
    .limit(1)
    .then(getSingleRecord)
);
```

## Examples

See the `src/db/examples.ts` file for complete examples of common database operations using Drizzle ORM.

## Benefits of Drizzle ORM

1. **Type Safety**: Full TypeScript support with type inference
2. **Performance**: Optimized query building and execution
3. **Transactions**: Native support for database transactions
4. **Flexibility**: More powerful query capabilities
5. **Maintainability**: Better code organization with schema definitions
6. **Migrations**: Built-in migration tools

## Need Help?

If you encounter any issues during migration, refer to:
- The official [Drizzle ORM documentation](https://orm.drizzle.team/docs/overview)
- The examples in `src/db/examples.ts`
- The utility functions in `src/db/utils.ts` 