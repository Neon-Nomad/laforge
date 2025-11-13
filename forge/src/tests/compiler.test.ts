
import { describe, it, expect, getResults } from './harness';
import { TestResult } from './index';
import { modelRegistry } from '../compiler/registry';
import { model, belongsTo, hasMany, manyToMany, beforeCreate, afterDelete, extend } from '../dsl';
import { policy } from '../dsl/policy';
import { generateZodSchemas } from '../compiler/zodGenerator';
import { generateSqlTemplates } from '../compiler/sqlGenerator';
import { generateRlsPolicies } from '../compiler/astToRls';
import { generateDomainServices } from '../compiler/domainGenerator';
import { generateMigrations } from '../compiler/migrationGenerator';
import { generateFastifyAdapter } from '../compiler/fastifyAdapter';
import { ForgeConfig, ModelDefinition } from '../compiler/types';

// --- Test Setup ---

// Clear registry before defining test models
modelRegistry.clear();

const Profile = model("Profile", {
    id: { type: "uuid", primaryKey: true },
    username: { type: "string" },
    bio: { type: "text", optional: true },
});

const Product = model("Product", {
    id: { type: "uuid", primaryKey: true, default: "uuid_generate_v4()" },
    tenantId: { type: "uuid", tenant: true },
    name: { type: "string" },
    stock: { type: "integer", default: "0" },
    isActive: { type: "boolean", default: "true" },
    archivedAt: { type: "datetime", optional: true },
    tags: { type: "jsonb", optional: true }
});

policy(Product, "read", ({ user, record }) => {
    return record.isActive || user.role === 'admin';
});
policy(Product, "update", ({ user, record }) => {
    return user.role === 'admin';
});
policy(Product, "delete", ({ user, record }) => user.role === 'admin' && !record.isActive);
// Add policy for advanced RLS test
policy(Product, "create", ({ user, record }) => record.stock > 10);

const Report = model("Report", {
    id: { type: "uuid", primaryKey: true },
    tenantId: { type: "uuid", tenant: true },
    isPublished: { type: "boolean" },
    authorId: { type: "uuid" },
    viewers: { type: "jsonb" } // Simulate TEXT[] for includes test
});

policy(Report, "read", ({ user, record }) => {
    // Complex policy to test AST compilation
    return (record.isPublished && record.authorId === user.id) || user.role === 'admin' || record.viewers.includes(user.id);
});

// --- Models for Relationship Tests ---
const User = model("User", {
    id: { type: "uuid", primaryKey: true },
    name: "string",
    posts: hasMany("Post"),
});

const Post = model("Post", {
    id: { type: "uuid", primaryKey: true },
    title: "string",
    author: belongsTo("User"),
    tags: manyToMany("Tag"),
});
policy(Post, "read", () => true);

const Tag = model("Tag", {
    id: { type: "uuid", primaryKey: true },
    name: "string",
    posts: manyToMany("Post"),
});

// --- Model for Extensibility Tests ---
const Task = model("Task", {
    id: { type: "uuid", primaryKey: true },
    title: { type: "string" },
    slug: { type: "string", optional: true },
    isArchived: { type: "boolean", default: "false" },
});

beforeCreate(Task, (data) => {
    // create a slug from the title
    if (data.title) {
        return { slug: data.title.toLowerCase().replace(/\s+/g, '-') };
    }
});

afterDelete(Task, ({ id }, ctx) => {
    // e.g., log this to an external system
    console.log(`Task with id ${id} was deleted.`);
});

extend(Task, {
    async archive(ctx, id: string) {
        // A custom method that uses a base method
        return this.update(ctx, id, { isArchived: true });
    }
});


const testModels = modelRegistry.getAllModels();
const multiTenantConfig: ForgeConfig = {
    domain: [], outDir: 'generated', db: 'postgres', dialect: 'postgres-rds', audit: true, multiTenant: true
};
const singleTenantConfig: ForgeConfig = {
    domain: [], outDir: 'generated', db: 'postgres', dialect: 'postgres-rds', audit: false, multiTenant: false
};


// --- Tests ---

export function runCompilerTests(): TestResult[] {

    describe("Compiler: Zod Generator", () => {
        const result = generateZodSchemas(testModels);
        const content = result.content;
        
        it("should generate base schemas correctly", () => {
            expect(content).stringContaining(`export const ProfileSchema = z.object({`);
            expect(content).stringContaining(`id: z.string().uuid(),`);
            expect(content).stringContaining(`username: z.string(),`);
            expect(content).stringContaining(`bio: z.string().optional(),`);
        });

        it("should generate create schemas correctly", () => {
            expect(content).stringContaining(`export const CreateProductSchema = z.object({`);
            const createSchemaBlock = content.split('export const CreateProductSchema = z.object({')[1].split('});')[0];
            
            expect(createSchemaBlock).stringNotContaining(`id:`); // no id on create
            expect(createSchemaBlock).stringNotContaining(`tenantId:`); // no tenantId on create
            expect(createSchemaBlock).stringContaining(`name: z.string(),`);
            expect(createSchemaBlock).stringContaining(`stock: z.number().int().optional(),`); // Optional due to default
            expect(createSchemaBlock).stringContaining(`isActive: z.boolean().optional(),`); // Optional due to default
        });
        
        it("should generate update schemas correctly", () => {
            expect(content).stringContaining(`export const UpdateProductSchema = z.object({`);
            const updateSchemaBlock = content.split('export const UpdateProductSchema = z.object({')[1].split('});')[0];

            expect(updateSchemaBlock).stringNotContaining(`id:`);
            expect(updateSchemaBlock).stringNotContaining(`tenantId:`);
            expect(updateSchemaBlock).stringContaining(`name: z.string().optional(),`);
            expect(updateSchemaBlock).stringContaining(`stock: z.number().int().optional(),`);
        });
    });

    describe("Compiler: SQL Generator (Multi-Tenant)", () => {
        const result = generateSqlTemplates(testModels, multiTenantConfig);
        const content = result.content;
        
        it("should generate multi-tenant findById query", () => {
            expect(content).stringContaining(`SELECT id, tenant_id, name, stock, is_active, archived_at, tags FROM products WHERE id = $1 AND tenant_id = $2;`);
        });

        it("should generate multi-tenant update query", () => {
            expect(content).stringContaining(`UPDATE products SET \${Object.keys(updates).map((key, i) => \`\${toSnakeCase(key)} = $\${i + 2}\`).join(', ')} WHERE id = $1 AND tenant_id = $\${Object.keys(updates).length + 2}`);
        });

        it("should generate multi-tenant delete query", () => {
            expect(content).stringContaining(`DELETE FROM products WHERE id = $1 AND tenant_id = $2;`);
        });
    });

    describe("Compiler: AST to RLS Generator", () => {
        const rlsSql = generateRlsPolicies(testModels, multiTenantConfig);
        
        it("should generate policies for the Product model", () => {
            expect(rlsSql).stringContaining(`-- RLS Policies for products`);
            expect(rlsSql).stringContaining(`ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;`);
        });

        it("should translate 'read' policy correctly", () => {
            const expectedSql = `((is_active) OR (current_setting('app.user_role') = 'admin'))`;
            expect(rlsSql).stringContaining(expectedSql);
        });

        it("should translate 'update' policy correctly", () => {
            const expectedSql = `(current_setting('app.user_role') = 'admin')`;
             expect(rlsSql).stringContaining(`FOR UPDATE USING ${expectedSql} WITH CHECK ${expectedSql}`);
        });
        
        it("should translate 'delete' policy correctly with NOT operator", () => {
            const expectedSql = `((current_setting('app.user_role') = 'admin') AND (NOT is_active))`;
            expect(rlsSql).stringContaining(`FOR DELETE USING ${expectedSql}`);
        });

        it("should handle complex nested boolean logic", () => {
            const expectedSql = `((((is_published) AND (author_id = current_setting('app.user_id')::uuid)) OR (current_setting('app.user_role') = 'admin')) OR (current_setting('app.user_id')::uuid = ANY(viewers)))`;
            expect(rlsSql).stringContaining(expectedSql);
        });
        
        it("should add a default tenant policy for INSERT", () => {
            const expectedSql = `(tenant_id = current_setting('app.tenant_id')::uuid) AND ((stock > 10))`;
            expect(rlsSql).stringContaining(`FOR INSERT WITH CHECK ${expectedSql}`);
        });
        
        it("should create a default tenant-isolated read policy if none is provided", () => {
            const productModelDef = testModels.find(m => m.name === 'Product');
            const modelWithoutReadPolicy = [{ ...productModelDef!, policies: {} }];
            const rls = generateRlsPolicies(modelWithoutReadPolicy, multiTenantConfig);
            expect(rls).stringContaining(`CREATE POLICY forge_select_products ON public.products FOR SELECT USING (tenant_id = current_setting('app.tenant_id')::uuid);`);
        });
    });

    describe("Compiler: Domain Generator", () => {
        const result = generateDomainServices(testModels, multiTenantConfig);
        const content = result.content;
        
        it("should generate domain classes for all models", () => {
            expect(content).stringContaining(`export class ProfileDomain {`);
            expect(content).stringContaining(`export class ProductDomain {`);
        });

        it("should inject tenantId on create", () => {
             expect(content).stringContaining(`let fullData = { ...validatedData, "tenantId": ctx.user.tenantId };`);
        });

        it("should include read policy check in findById", () => {
            const expectedCheck = `const canRead = (({ user, record }) => { return record.isActive || user.role === 'admin'; }); if (result && !await canRead({ user: ctx.user, record: result }))`;
            expect(content).stringContaining(expectedCheck);
        });

        it("should fetch record and check update policy before updating", () => {
            expect(content).stringContaining(`const recordToUpdate = await this.findById(ctx, id);`);
            const expectedCheck = `const canUpdate = (({ user, record }) => { return user.role === 'admin'; }); if (!await canUpdate({ user: ctx.user, record: recordToUpdate }))`;
            expect(content).stringContaining(expectedCheck);
        });
        
        it("should include audit log calls when audit is true", () => {
            expect(content).stringContaining(`ctx.audit.record('create', { model: 'Product'`);
            expect(content).stringContaining(`ctx.audit.record('update', { model: 'Product'`);
            expect(content).stringContaining(`ctx.audit.record('delete', { model: 'Product'`);
        });
    });

    describe("Compiler: Migration Generator", () => {
        const results = generateMigrations(testModels);
        const content = results[0].content;

        it("should generate a CREATE TABLE statement for each model", () => {
            expect(content).stringContaining(`CREATE TABLE IF NOT EXISTS public.profiles`);
            expect(content).stringContaining(`CREATE TABLE IF NOT EXISTS public.products`);
        });

        it("should map types and constraints correctly", () => {
            expect(content).stringContaining(`id UUID PRIMARY KEY NOT NULL`);
            expect(content).stringContaining(`username VARCHAR(255) NOT NULL`);
            expect(content).stringContaining(`bio TEXT`);
            expect(content).stringContaining(`tenant_id UUID NOT NULL`);
            expect(content).stringContaining(`stock INTEGER NOT NULL DEFAULT 0`);
            expect(content).stringContaining(`is_active BOOLEAN NOT NULL DEFAULT true`);
            expect(content).stringContaining(`archived_at TIMESTAMP WITH TIME ZONE`);
            expect(content).stringContaining(`tags JSONB`);
        });
    });

    describe("Compiler: Relationships", () => {
        const migrationResult = generateMigrations(testModels)[0].content;
        const sqlResult = generateSqlTemplates(testModels, multiTenantConfig).content;
        const domainResult = generateDomainServices(testModels, multiTenantConfig).content;

        it("should add foreign key columns and constraints for belongsTo", () => {
            expect(migrationResult).stringContaining('author_id UUID NOT NULL');
            expect(migrationResult).stringContaining('FOREIGN KEY (author_id) REFERENCES public.users(id)');
        });

        it("should create join tables for manyToMany", () => {
            expect(migrationResult).stringContaining('CREATE TABLE IF NOT EXISTS public.post_tags');
            expect(migrationResult).stringContaining('post_id UUID NOT NULL');
            expect(migrationResult).stringContaining('tag_id UUID NOT NULL');
            expect(migrationResult).stringContaining('PRIMARY KEY (post_id, tag_id)');
            expect(migrationResult).stringContaining('FOREIGN KEY (post_id) REFERENCES public.posts(id) ON DELETE CASCADE');
            expect(migrationResult).stringContaining('FOREIGN KEY (tag_id) REFERENCES public.tags(id) ON DELETE CASCADE');
        });

        it("should generate SQL queries for hasMany relations", () => {
            expect(sqlResult).stringContaining('export const findPostsByUserId = `SELECT id, title, author_id FROM posts WHERE author_id = $1;`');
        });
        
        it("should generate domain helpers for belongsTo relations", () => {
            expect(domainResult).stringContaining('async findAuthorForPost(ctx: DomainContext, record: zod.Post): Promise<zod.User | null>');
            expect(domainResult).stringContaining('return this.deps.userDomain.findById(ctx, record.authorId);');
        });

        it("should generate domain helpers for hasMany relations", () => {
            expect(domainResult).stringContaining('async findPostsForUser(ctx: DomainContext, record: zod.User): Promise<zod.Post[]>');
            expect(domainResult).stringContaining(`const res = await ctx.db.query(sql.findPostsByUserId, [record.id]);`);
            // Check that it applies the read policy of the target model
            expect(domainResult).stringContaining(`const canRead = (() => true);`);
        });
    });
    
    describe("Compiler: Extensibility (Hooks & Extensions)", () => {
        const taskModel = testModels.find(m => m.name === 'Task') as ModelDefinition;
        const result = generateDomainServices([taskModel], singleTenantConfig);
        const content = result.content;
        
        it("should inject beforeCreate hook and modify data", () => {
            expect(content).stringContaining(`const beforeCreateHook0 = (data) => {`);
            expect(content).stringContaining(`return { slug: data.title.toLowerCase().replace`);
            expect(content).stringContaining(`if (hookResult0) { fullData = { ...fullData, ...hookResult0 }; }`);
        });
        
        it("should inject afterDelete hook", () => {
            expect(content).stringContaining(`const afterDeleteHook0 = ({ id }, ctx) => {`);
            expect(content).stringContaining(`console.log(\`Task with id \${id} was deleted.\`);`);
        });

        it("should inject extended domain methods", () => {
            expect(content).stringContaining(`async archive(ctx, id: string) {`);
            expect(content).stringContaining(`return this.update(ctx, id, { isArchived: true });`);
        });
    });

    describe("Compiler: Fastify Adapter Generator", () => {
        const result = generateFastifyAdapter(testModels);
        const content = result.content;
        
        it("should import all domain services", () => {
            expect(content).stringContaining(`import { profileDomain, productDomain, reportDomain, userDomain, postDomain, tagDomain, taskDomain, DomainContext, UserContext, AuditContext } from './domain';`);
        });

        it("should create routes for each model", () => {
            expect(content).stringContaining(`// --- Routes for Profile ---`);
            expect(content).stringContaining(`fastify.post('/profile'`);
            expect(content).stringContaining(`fastify.get('/profile/:id'`);
            
            expect(content).stringContaining(`// --- Routes for Product ---`);
            expect(content).stringContaining(`fastify.patch('/product/:id'`);
            expect(content).stringContaining(`fastify.delete('/product/:id'`);
        });

        it("should call the correct domain method in routes", () => {
            expect(content).stringContaining(`const result = await profileDomain.create(ctx, request.body as any);`);
            expect(content).stringContaining(`const result = await productDomain.findById(ctx, id);`);
        });
        
        it("should allow a custom audit provider", () => {
            expect(content).stringContaining(`auditLogProvider?: AuditContext;`);
            expect(content).stringContaining(`audit: options.auditLogProvider || createDefaultAuditContext(),`);
        });
    });

    return getResults();
}
