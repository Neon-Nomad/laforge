
import { modelRegistry } from '../compiler/registry';
import { ModelSchema, ModelDefinition, Model, FieldType, FieldOptions, Relation, RelationDef } from '../compiler/types';

function toCamelCase(str: string): string {
    const pascal = str.replace(/(?:^|-|_)(\w)/g, (_, c) => c.toUpperCase()).replace(/ /g, '');
    return pascal.charAt(0).toLowerCase() + pascal.slice(1);
}

/**
 * Defines a data model and registers it with the Forge compiler.
 *
 * @param name The name of the model (e.g., "User").
 * @param schema The schema defining the model's fields.
 * @returns A model reference object.
 */
export function model<TName extends string, TSchema extends ModelSchema>(
  name: TName,
  schema: TSchema
): Model<TName, TSchema> {
  if (modelRegistry.hasModel(name)) {
    throw new Error(`Model "${name}" has already been defined.`);
  }

  // Work on a copy to avoid mutating the original schema object
  const finalSchema: ModelSchema = { ...schema };
  const relations: RelationDef[] = [];

  // --- Pre-process schema for relationships ---
  for (const [key, value] of Object.entries(finalSchema)) {
    if (typeof value === 'object' && value && (value as any).__typeName === 'Relation') {
        const rel = value as Relation<any>;
        const foreignKey = `${key}Id`;

        if (rel.type === 'belongsTo') {
            // If author: belongsTo(User), add authorId: { type: 'uuid' }
            if (!finalSchema[foreignKey]) {
                finalSchema[foreignKey] = { type: 'uuid' };
            }
            relations.push({ name: key, type: 'belongsTo', targetModelName: rel.targetModelName, foreignKey });
        } else if (rel.type === 'hasMany') {
            // Foreign key is on the target model, not here. We just register the relation.
            // The foreign key on the target is inferred by convention: `modelNameId`
            const remoteForeignKey = `${toCamelCase(name)}Id`;
            relations.push({ name: key, type: 'hasMany', targetModelName: rel.targetModelName, foreignKey: remoteForeignKey });
        } else if (rel.type === 'manyToMany') {
            const otherModelFk = `${toCamelCase(rel.targetModelName)}Id`;
            const thisModelFk = `${toCamelCase(name)}Id`;
            const joinTableName = [name, rel.targetModelName].sort().join('_').toLowerCase() + 's';
            relations.push({ name: key, type: 'manyToMany', targetModelName: rel.targetModelName, foreignKey: thisModelFk, through: joinTableName });
        }
    }
  }


  const primaryKeys = Object.entries(finalSchema).filter(([, value]) => typeof value === 'object' && (value as FieldOptions).primaryKey);

  if (primaryKeys.length === 0) {
    const idField = finalSchema.id as FieldType | FieldOptions | undefined;
    if (!idField) {
        throw new Error(`Model "${name}" must have an 'id' field or a field marked with primaryKey: true.`);
    }
    
    if (typeof idField === 'string') {
        finalSchema.id = { type: idField, primaryKey: true };
    } else if (typeof idField === 'object' && !(idField as any).primaryKey) {
        finalSchema.id = { ...idField, primaryKey: true };
    }
  } else if (primaryKeys.length > 1) {
    throw new Error(`Model "${name}" has multiple primary keys defined. Only one is allowed.`);
  }

  const definition: ModelDefinition = {
    name,
    schema: finalSchema,
    policies: {},
    relations,
    hooks: [],
    extensions: [],
  };

  modelRegistry.registerModel(definition);

  // Return a proxy/reference object that can be used in policies
  return {
    __typeName: 'Model',
    name,
    schema: finalSchema as TSchema,
  };
}
