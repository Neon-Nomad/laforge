
import { modelRegistry } from '../compiler/registry';
import { Model, HookType, HookHandler } from '../compiler/types';

function createHook(type: HookType) {
  return function <TModel extends Model<string, any>>(
    modelRef: TModel,
    handler: HookHandler<TModel['schema']>
  ) {
    const model = modelRegistry.getModel(modelRef.name);
    if (!model) {
      throw new Error(`Cannot define hook for unregistered model "${modelRef.name}".`);
    }
    model.hooks.push({
      type,
      handler,
      handlerSource: handler.toString(),
    });
  };
}

export const beforeCreate = createHook('beforeCreate');
export const afterCreate = createHook('afterCreate');
export const beforeUpdate = createHook('beforeUpdate');
export const afterUpdate = createHook('afterUpdate');
export const beforeDelete = createHook('beforeDelete');
export const afterDelete = createHook('afterDelete');
