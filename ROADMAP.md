
# Forge Roadmap

This document outlines the planned features and improvements for Forge.

## v0.1: Core Foundation

-   [x] Core DSL for `model` and `policy` definitions.
-   [x] In-memory registry for domain definitions.
-   [x] Zod schema generator.
-   [x] Basic SQL CRUD template generator.
-   [x] Domain service layer generator with policy enforcement.
-   [x] AST-to-RLS compiler for basic expressions (`===`, `&&`, `||`, `!`).
-   [x] Initial Fastify v1 adapter for auto-generated routes.
-   [x] Basic CLI to orchestrate the build process.
-   [x] Support for core data types.
-   [x] Multi-tenancy support via `tenant: true`.
-   [x] Basic `CREATE TABLE` migration generator.

## v0.2: Relations & Migrations

-   [x] Full schema-diffing for migration generation (ALTER TABLE, etc.).
-   [x] DSL for `belongsTo`, `hasMany`, and `manyToMany` relationships.
-   [x] Generate domain service methods for fetching related records.
-   [x] Support for more data types (`integer`, `boolean`, `jsonb`, `text`).
-   [x] Improved CLI with `watch` mode and better error reporting.

## v0.3: Advanced Policies & Customization

-   [x] Support for more complex expressions in RLS translation (e.g., `>`, `<`, `includes`).
-   [x] Allow custom functions and queries in the domain service layer via `extend()`.
-   [x] Introduce lifecycle hooks (`beforeCreate`, `afterUpdate`, etc.) in model definitions.
-   [x] Pluggable audit log backends (e.g., Logstash, database table).

## v0.4: Expanding the Ecosystem

-   [ ] Express.js framework adapter.
-   [ ] Hono framework adapter.
-   [ ] Support for other database dialects (e.g., MySQL, SQLite). RLS support will vary.
-   [ ] GraphQL adapter (auto-generated schemas, queries, and mutations).

## v1.0: Production Ready

-   [x] Comprehensive test suite.
-   [ ] Performance optimizations for the compiler.
-   [ ] Stabilized API and DSL.
-   [ ] Detailed documentation and tutorials.
-   [ ] Community plugins and extensions support.
