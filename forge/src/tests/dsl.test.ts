import { describe, it, expect, getResults } from './harness';
import { modelRegistry } from '../compiler/registry';
import { model } from '../dsl/model';
import { policy } from '../dsl/policy';
import { TestResult } from './index';

export function runDslTests(): TestResult[] {
  
  // Clean registry before each test group
  modelRegistry.clear();

  describe("Forge DSL: model()", () => {
    it("should register a model definition correctly", () => {
      model("User", {
        id: { type: "uuid", primaryKey: true },
        name: "string",
      });
      const userModel = modelRegistry.getModel("User");
      expect(userModel).toBeDefined();
      expect(userModel?.name).toBe("User");
      expect(userModel?.schema.name).toBe("string");
    });

    it("should throw an error for duplicate model names", () => {
      model("DuplicateModel", { id: "uuid" });
      expect(() =>
        model("DuplicateModel", { id: "uuid" })
      ).toThrow('Model "DuplicateModel" has already been defined.');
    });

    it("should automatically assign primary key to 'id' field if not specified", () => {
      model("ImplicitPK", {
        id: { type: "uuid" },
        email: "string",
      });
      const pkModel = modelRegistry.getModel("ImplicitPK");
      const idField = pkModel?.schema.id;
      expect(typeof idField).toBe("object");
      expect((idField as any).primaryKey).toBe(true);
    });
    
    it("should throw an error if no primary key or 'id' field is present", () => {
        expect(() =>
          model("NoPK", { name: "string", email: "string"})
        ).toThrow(`Model "NoPK" must have an 'id' field or a field marked with primaryKey: true.`);
    });

    it("should throw an error if multiple primary keys are defined", () => {
        expect(() =>
            model("MultiPK", {
                key1: { type: "uuid", primaryKey: true },
                key2: { type: "uuid", primaryKey: true }
            })
        ).toThrow('Model "MultiPK" has multiple primary keys defined. Only one is allowed.');
    });
  });

  describe("Forge DSL: policy()", () => {
    it("should attach a policy to a registered model", () => {
      const Post = model("Post", {
        id: { type: "uuid", primaryKey: true },
        authorId: "uuid",
      });
      const handler = ({ user, record }: any) => record.authorId === user.id;
      policy(Post, "update", handler);
      
      const postModel = modelRegistry.getModel("Post");
      const updatePolicy = postModel?.policies.update;

      expect(updatePolicy).toBeDefined();
      expect(updatePolicy?.action).toBe("update");
      expect(updatePolicy?.handler).toBe(handler);
      expect(updatePolicy?.handlerSource).toBe(handler.toString());
    });

    it("should throw an error when defining a policy for an unregistered model", () => {
        const UnregisteredModel = { __typeName: "Model", name: "Unregistered", schema: {} } as any;
        expect(() => {
            policy(UnregisteredModel, "read", () => true);
        }).toThrow('Cannot define policy for unregistered model "Unregistered"');
    });

    it("should allow overwriting an existing policy (with a warning)", () => {
        // This test relies on console.warn, which is hard to test here,
        // but we can verify the overwrite behavior.
        const Article = model("Article", { id: "uuid", ownerId: "uuid" });
        const originalPolicy = () => true;
        const newPolicy = () => false;

        policy(Article, "read", originalPolicy);
        const p1 = modelRegistry.getModel("Article")?.policies.read;
        expect(p1?.handler).toBe(originalPolicy);
        
        policy(Article, "read", newPolicy);
        const p2 = modelRegistry.getModel("Article")?.policies.read;
        expect(p2?.handler).toBe(newPolicy);
    });
  });

  return getResults();
}
