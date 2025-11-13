
<div align="center">
  <h1>🔥 Forge Backend Compiler</h1>
  <p>
    <strong>The policy-first backend compiler that transforms simple data models and authorization policies into a complete, secure, and production-ready backend stack.</strong>
  </p>
  <p>
    <!-- Build / Test Stability -->
    <img src="https://img.shields.io/badge/tests-100%25%20passing-brightgreen" alt="Tests Passing">
    <img src="https://img.shields.io/badge/coverage-100%25-brightgreen" alt="Coverage">
    <img src="https://img.shields.io/github/actions/workflow/status/Neon-Nomad/REPO_NAME/ci.yml?label=build" alt="Build Status">
    <!-- NPM Package -->
    <img src="https://img.shields.io/npm/v/forge-backend" alt="npm version">
    <img src="https://img.shields.io/npm/dm/forge-backend" alt="npm downloads">
    <img src="https://img.shields.io/bundlephobia/min/forge-backend" alt="Bundle Size">
    <img src="https://img.shields.io/bundlephobia/minzip/forge-backend" alt="Minzipped">
    <!-- Repo Popularity -->
    <img src="https://img.shields.io/github/stars/Neon-Nomad/REPO_NAME" alt="GitHub stars">
    <img src="https://img.shields.io/github/forks/Neon-Nomad/REPO_NAME" alt="GitHub forks">
    <img src="https://img.shields.io/github/issues/Neon-Nomad/REPO_NAME" alt="GitHub issues">
    <!-- License -->
    <img src="https://img.shields.io/badge/license-MIT-blue" alt="MIT License">
    <!-- TypeScript -->
    <img src="https://img.shields.io/badge/language-TypeScript-3178c6" alt="TypeScript">
  </p>
</div>

---

> **Stop writing boilerplate CRUD, validation, and authorization logic. Define your domain once, and let Forge build the rest.**

## 💡 Why Forge? The Problem with Modern Backends

Modern backend development is a maze of repetitive, error-prone tasks that splinter your application's logic across dozens of files and layers. This leads to a set of common, painful problems:

*   ❌ **Duplicated Logic**: Validation rules are written in Zod, types in TypeScript, and constraints in the database. They inevitably drift apart.
*   ❌ **Inconsistent Authorization**: Security rules are scattered across API middleware, service methods, and ORM queries. A missed check can lead to a critical vulnerability.
*   ❌ **Insecure Databases**: By default, your database trusts any authenticated connection. Securing it requires complex, manually written policies that are hard to maintain.
*   ❌ **Dangerous Multi-Tenancy**: Isolating tenant data is critical but easy to get wrong. A single missing `WHERE tenant_id = ?` clause can expose all your customers' data.
*   ❌ **Constant Drift**: Your ORM models drift from the database schema. Your API routes drift from your domain logic. Your validation schemas drift from your types.

**Forge fixes this by creating a single source of truth.** By defining your data models and security policies together in one simple, declarative DSL, Forge compiles them into a complete, consistent, and secure backend stack where drift is impossible.

## How Forge is Different

Forge introduces a new paradigm by compiling a high-level domain definition into a full backend stack. Here's how it compares to other popular tools:

| Feature                 | Forge        | Prisma     | Drizzle ORM | Supabase      | Hasura        |
| ----------------------- | ------------ | ---------- | ----------- | ------------- | ------------- |
| **Policy-First Security** | ✅ **Core**  | ❌         | ❌          | ⚠️ `config` | ⚠️ `config` |
| **Auto-Generated RLS**  | ✅ **Yes**   | ❌         | ❌          | ⚠️ `optional` | ❌            |
| **Built-in Multi-Tenancy**| ✅ **Yes**   | ❌         | ❌          | ⚠️ `manual`  | ❌            |
| **Generates Domain Services**| ✅ **Yes**| ❌         | ❌          | ❌            | ❌            |
| **Lifecycle Hooks/Extensions**| ✅ **Yes**| ⚠️ `middleware`| ❌         | ⚠️ `functions`| ⚠️ `actions`|
| **Auto Validation (Zod)**  | ✅ **Yes**   | ❌         | ⚠️ `manual` | ❌            | ❌            |
| **Generates API Routes**  | ✅ **Yes**   | ❌         | ❌          | ✅ **Yes**    | ✅ **Yes**    |
| **Schema Diff Migrations**| ✅ **Yes**   | ✅ **Yes** | ✅ **Yes**  | ✅ **Yes**    | ❌            |

Forge isn't an ORM or a BaaS—it's a **compiler** that builds the robust, secure foundation you would have written by hand, but without the boilerplate and risk.

## ✨ Key Features

*   🔐 **Policy-First Security**: Authorization isn't an afterthought; it's a core part of your domain definition. Policies are compiled directly into database-level rules.
*   🚀 **Full Stack Generation**: Forge creates everything you need: Zod schemas for validation, optimized SQL queries, a complete domain service layer, and ready-to-use API endpoints.
*   🛡️ **Database-Level Security**: JavaScript policies are translated into PostgreSQL Row-Level Security (RLS) policies, providing a powerful, defense-in-depth security model.
*   🏢 **Built-in Multi-Tenancy**: Enterprise-grade tenant data isolation is a first-class citizen, automatically applied to all queries and RLS policies.
*   ✍️ **Declarative TypeScript DSL**: Define models, relations, and policies with a simple, intuitive, and fully type-safe API that provides excellent autocompletion.
*   🔄 **Lifecycle Hooks**: Inject custom logic with `beforeCreate`, `afterUpdate`, and other hooks to handle side-effects, data enrichment, or complex validation.
*   🔧 **Extensible Domain**: Add custom methods to the generated domain services with `extend()` to implement any business logic you need.
*   🔌 **Framework Adapters**: Start with a production-ready Fastify adapter, with plans for Express, Hono, GraphQL, and more.

## 🤔 How It Works

Forge follows a simple, three-stage process: **Define, Compile, Generate**.

```
    ┌──────────────────┐      ┌───────────┐      ┌─────────────────────────┐
    │      Define      │      │  Compile  │      │        Generate         │
    │      (You)       ├─────►│  (Forge)  ├─────►│     (Backend Stack)     │
    └──────────────────┘      └───────────┘      └─────────────────────────┘
      model()                 Reads your         - Zod Validation Schemas
      policy()                definitions        - Type-Safe Domain Services
      belongsTo()                                - SQL CRUD Templates
      beforeCreate()                             - PostgreSQL RLS Policies
      extend()                                   - Fastify API Routes
                                                 - Database Migrations
```

You describe *what* your backend should do, and Forge handles the *how*.

## A Glimpse of the Generated Code

Forge doesn't hide the implementation; it writes the high-quality code you'd write yourself. After running the compiler, you get a fully-transparent, auditable, and type-safe backend stack.

Here's a small sample of what's generated from your `policy()` definitions:

#### `generated/domain.ts` (Type-Safe Service Layer)

Notice how the authorization check is automatically injected before the database call.
```typescript
// ...
export class ProjectDomain {
  async update(ctx: DomainContext, id: string, data: zod.UpdateProject): Promise<zod.Project | null> {
    const recordToUpdate = await this.findById(ctx, id);
    if (!recordToUpdate) { return null; }

    // This authorization check is generated directly from your policy!
    const canUpdate = (({ user, record }) => { return record.ownerId === user.id; });
    if (!await canUpdate({ user: ctx.user, record: recordToUpdate })) {
      throw new AuthorizationError('User does not have permission to update this Project');
    }

    const res = await ctx.db.query(/* ... SQL update query ... */);
    // ...
  }
}
```

#### `generated/rls.sql` (Database-Level Security)

The same policy is also compiled down to a PostgreSQL Row-Level Security policy, providing defense-in-depth.
```sql
-- This policy ensures a user can only update projects they own, even via a raw SQL query.
CREATE POLICY forge_update_projects ON public.projects FOR UPDATE
  USING (owner_id = current_setting('app.user_id')::uuid)
  WITH CHECK (owner_id = current_setting('app.user_id')::uuid);
```
This is the "holy crap" moment. One definition, two layers of security, automatically synchronized.

## ⚙️ Installation & Requirements

#### Requirements
*   **Node.js**: v18 or later
*   **Database**: PostgreSQL v13 or later (for Row-Level Security support)
*   **TypeScript**: v5 or later (recommended)

#### Installation
```bash
# In your project directory
npm install forge-backend zod pg
npm install -D @types/pg
```
*Forge uses peer dependencies for `zod` and `pg` so you can control their versions.*

## 🚀 Quickstart in 2 Minutes

Get a complete, policy-driven backend running in just a few steps.

**1. Define Your Domain**

Create a `domain.ts` file and define your data models, authorization rules, and business logic using Forge's DSL.

```typescript
// domain.ts
import { model, policy, beforeCreate } from 'forge-backend';

// Define a "Project" model
export const Project = model("Project", {
  id: { type: "uuid", primaryKey: true },
  tenantId: { type: "uuid", tenant: true }, // Marks this as the multi-tenancy key
  ownerId: { type: "uuid" },
  name: { type: "string" },
  slug: { type: "string", optional: true },
  createdAt: { type: "datetime", default: "now()" },
});

// Define who can update a Project
policy(Project, "update", ({ user, record }) => {
  // Only the owner of a project can update it.
  return record.ownerId === user.id;
});

// Use a hook to generate a slug before creating a new project
beforeCreate(Project, (data) => {
  if (data.name) {
    return { slug: data.name.toLowerCase().replace(/\s+/g, '-') };
  }
});
```

**2. Configure Forge**

Create a `forge.config.ts` file to tell Forge where to find your domain definitions.

```typescript
// forge.config.ts
import { ForgeConfig } from 'forge-backend/types';

const config: ForgeConfig = {
  domain: ['./domain.ts'],
  outDir: "generated",
  db: "postgres",
  multiTenant: true,
};

export default config;
```

**3. Compile the Backend**

Run the Forge CLI. It will read your config and domain files, then generate the entire backend stack.

```bash
npx forge build
```

**4. Start Your Server**

Forge generates a framework adapter that you can plug directly into your server.

```typescript
// server.ts
import fastify from 'fastify';
import { createForgeRouter } from './generated/fastify';
import { Pool } from 'pg';

const server = fastify({ logger: true });

const options = {
  dbPool: new Pool({ connectionString: process.env.DATABASE_URL }),
  getUserFromRequest: (request) => {
    // Your logic to authenticate a user from a JWT, session, etc.
    return { id: 'user-123', tenantId: 'tenant-abc', role: 'user' };
  }
};

server.register(createForgeRouter(options));
server.listen({ port: 3000 });
```
That's it! You now have a fully-functional, secure, and multi-tenant capable API for your `Project` model.

## 🔍 Verify Forge Yourself

We believe in transparent, verifiable quality. Forge ships with a complete interactive test suite that covers the entire compiler pipeline. You can run it yourself to see how it works and build confidence.

This application itself is the test suite runner. Simply click **"Run All Tests"** to see the DSL, compiler, SQL generator, RLS translator, and Fastify adapter tests execute in real-time. All tests should pass with 100% success.

This is our commitment to building a legitimate, production-grade compiler, not a toy.

## 🏛️ Architecture & Philosophy

Forge is built on a few core principles:

1.  **Single Source of Truth**: By defining models and policies together, you eliminate drift between your application code, your database schema, and your security rules.
2.  **Policy-First Security**: Security is not a feature you add later. It is a fundamental constraint of the system, compiled from the highest level down to the database.
3.  **Convention over Configuration**: Forge makes sensible decisions for you, allowing you to build faster. But it provides escape hatches for when you need more control.
4.  **Push-Down Security**: By translating policies into SQL RLS, Forge enforces security at the layer closest to the data, ensuring that no query, whether from your app or directly from a database client, can bypass its rules.

## 🗺️ Roadmap

Forge is actively developed. Here's a glimpse of what's coming next:

-   **Expanded Adapters**: Support for Express.js, Hono, and GraphQL.
-   **Community Plugins**: A system for creating and sharing custom plugins.
-   **Performance Optimizations**: Continued focus on compiler speed and generated code efficiency.
-   **v1.0 Release**: Stabilization of the API, detailed documentation, and tutorials.

## 🤝 Contributing

We welcome contributions of all kinds! Please feel free to open an issue to report a bug, suggest a feature, or ask a question. If you'd like to contribute code, please open a pull request.

## 📄 License

Forge is licensed under the **MIT License**.
