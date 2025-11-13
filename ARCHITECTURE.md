
# Forge Architecture

Forge is composed of three main components: the Domain-Specific Language (DSL), the Compiler, and the Adapters.

## 1. The DSL (Domain-Specific Language)

The DSL is the public-facing API that developers use to define their application's domain. It consists of two primary functions: `model()` and `policy()`.

-   **`model(name, schema)`**: Defines a data entity, its fields, and their types. It also captures metadata like primary keys, tenant identifiers, and default values.
-   **`policy(model, action, handler)`**: Attaches an authorization rule to a specific action (`create`, `read`, `update`, `delete`) on a model.

All definitions are collected in an in-memory `ModelRegistry` when the domain files are imported by the compiler.

### Type Inference

The DSL is designed to provide strong TypeScript inference. When you define a model, Forge creates corresponding types that can be used throughout your application, ensuring type safety from the database to the API.

## 2. The Compiler Pipeline

The Forge compiler is a multi-stage process that transforms the abstract definitions from the `ModelRegistry` into concrete code and configuration artifacts. It runs as a series of independent generators.

1.  **Zod Schema Generation**: The model schema is translated into `zod` objects for runtime validation. This ensures all incoming data through the API is well-formed.

2.  **SQL Template Generation**: For each model, standard CRUD (Create, Read, Update, Delete) SQL queries are generated. These are parameterized templates designed for use with a PostgreSQL driver like `pg`.

3.  **Policy Guard Generation**: Each policy function is converted into a TypeScript guard function (e.g., `canUpdateProject(ctx, record)`). These functions are used in the domain service layer to check permissions before executing a database operation.

4.  **AST to SQL RLS Translation**: This is a key security feature. Forge parses the JavaScript AST (Abstract Syntax Tree) of the policy function's boolean expression and translates it into an equivalent SQL `WHERE` clause.
    -   `record.ownerId === user.id` becomes `owner_id = current_setting('app.user_id')::uuid`
    -   This allows security policies to be enforced at the database row level, providing a powerful layer of defense.

5.  **Domain Service Generation**: A comprehensive domain service class is generated for each model (e.g., `ProjectDomain`). This class encapsulates all CRUD logic and automatically applies:
    -   Zod validation on inputs.
    -   Policy guard checks before execution.
    -   Multi-tenancy filtering (`WHERE tenant_id = ?`).
    -   Audit logging hooks.

6.  **Migration Generation**: The compiler compares the current model definitions against a snapshot of the previous state (not yet fully implemented, currently generates `CREATE TABLE` statements) and generates SQL migration files.

7.  **Framework Adapter Generation**: Finally, the compiler generates code to wire everything up to a specific web framework. The `FastifyAdapter` creates API routes (`POST /project`, `GET /project/:id`, etc.) for each model, handling request parsing, context creation, and calling the appropriate domain service method.

## 3. Multi-Tenant Enforcement

Multi-tenancy is a first-class citizen in Forge.

-   **DSL**: Marking a field with `{ tenant: true }` in a model definition flags it as the tenant key.
-   **Domain Layer**: All generated `find`, `update`, and `delete` operations will automatically include a `WHERE` clause to filter by the current user's `tenantId` from the context (`ctx`).
-   **RLS Policies**: The generated Row-Level Security policies also include a check against `current_setting('app.tenant_id')::uuid`, ensuring that even direct database queries are tenant-isolated.
