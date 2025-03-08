This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Database Setup with Drizzle ORM

This project uses [Drizzle ORM](https://orm.drizzle.team/) for database operations.

### Environment Setup

1. Copy the `.env.example` file to `.env` and update the database connection strings:

```bash
cp .env.example .env
```

2. Configure your environment:

   - For local development:
     - Set `IS_DEV=true`
     - Update `DEV_DATABASE_URL` with your local PostgreSQL connection string
   
   - For production:
     - Set `IS_DEV=false`
     - Update `JOBS_TABLE_DATABASE_URL` with your production database connection string

3. Set up your local PostgreSQL database (for development):

```bash
# Create a new PostgreSQL database
createdb leo_dev

# Or using Docker
docker run --name postgres-leo -e POSTGRES_PASSWORD=postgres -e POSTGRES_USER=postgres -e POSTGRES_DB=leo_dev -p 5432:5432 -d postgres
```

### Database Migrations

There are two ways to apply schema changes:

```bash
# Option 1: Direct push (development)
# This directly pushes schema changes to the database without SQL files
npx drizzle-kit push:pg

# Option 2: Migration-based workflow (recommended for production)
# Generate SQL migration files based on schema changes
npx drizzle-kit generate

# Apply the generated migrations
npx drizzle-kit migrate
```

For local development, the push command is simpler. For production, the migration-based workflow provides better control and versioning.

### Database Schema

The database schema is defined in `src/db/schema.ts`. You can modify this file to add or update tables.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
