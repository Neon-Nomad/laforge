
import { Model, Relation } from '../compiler/types';

// FIX: Update relation helpers to accept a model object or a model name string
// to resolve circular dependency issues during model definition.
export function belongsTo(model: Model<string, any> | string): Relation<'belongsTo'> {
    return {
        __typeName: 'Relation',
        type: 'belongsTo',
        targetModelName: typeof model === 'string' ? model : model.name,
    };
}

export function hasMany(model: Model<string, any> | string): Relation<'hasMany'> {
    return {
        __typeName: 'Relation',
        type: 'hasMany',
        targetModelName: typeof model === 'string' ? model : model.name,
    };
}

export function manyToMany(model: Model<string, any> | string): Relation<'manyToMany'> {
    return {
        __typeName: 'Relation',
        type: 'manyToMany',
        targetModelName: typeof model === 'string' ? model : model.name,
    };
}
