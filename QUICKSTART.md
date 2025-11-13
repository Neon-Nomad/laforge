
# Forge Quickstart Guide

Get a complete, policy-driven blog backend running in under 2 minutes.

## Prerequisites

-   Node.js (v18+)
-   npm or yarn
-   A running PostgreSQL database

## Step 1: Set up the Project

While Forge is a framework, we'll simulate its use within the provided example directory.

First, install dependencies. In a real project, you would `npm install forge-framework`, but here we'll install the peer dependencies.

```bash
npm install zod fastify pg
```

## Step 2: Configure your Database

Create a `.env` file in the root of the project and add your PostgreSQL connection string:

```
DATABASE_URL="postgresql://user:password@host:port/database"
```

## Step 3: Define your Domain

Open `examples/blog/domain.ts`. Here you'll find pre-defined models (`User`, `Post`, `Comment`) and authorization policies using the Forge DSL. This is the single source of truth for your application's backend.

```typescript
// examples/blog/domain.ts

// A User can only update their own profile.
policy(User, "update", ({ user, record }) => {
  return record.id === user.id;
});

// A Post can only be deleted by its author or an admin.
policy(Post, "delete", ({ user, record }) => {
  return record.authorId === user.id || user.role === 'admin';
});

// ... and so on for all models and actions.
```

## Step 4: Compile the Backend

Run the Forge CLI to compile your domain definitions into a fully functional backend.

```bash
# This command simulates running the compiler
node forge/src/cli/forge.ts
```

Check the `generated/` directory. You will find:
- `domain.ts`: Type-safe services for `User`, `Post`, and `Comment`.
- `zod.ts`: Zod schemas for validation.
- `sql.ts`: Raw SQL query templates.
- `rls.sql`: PostgreSQL Row-Level Security policies.
- `migrations/`: SQL files to create your database tables.

## Step 5: Run Migrations and Seed Data

Connect to your PostgreSQL database and run the SQL from `generated/migrations/` to create the tables.

Then, run the seed script to populate your database with sample data. The seed script uses the newly generated domain services.

```bash
# This command simulates running the seeder
node examples/blog/seed.ts
```

## Step 6: Start the Server

A simple Fastify server can now be created to serve your API.

```typescript
// server.ts
import fastify from 'fastify';
import { createForgeRouter } from './generated/fastify';

const server = fastify({ logger: true });

// Register the auto-generated routes
server.register(createForgeRouter());

server.listen({ port: 3000 }, (err, address) => {
  if (err) {
    server.log.error(err);
    process.exit(1);
  }
});
```

Run `node server.ts` and you have a fully-functional, secure, multi-tenant capable blog API running!
