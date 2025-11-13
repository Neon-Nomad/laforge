
import { modelRegistry } from '../compiler/registry';
import { PolicyAction, PolicyHandler, Model } from '../compiler/types';

/**
 * Attaches an authorization policy to a model for a specific action.
 *
 * @param modelRef The model reference returned by `model()`.
 * @param action The action this policy applies to ("create", "read", "update", "delete").
 * @param handler The function that implements the policy logic.
 */
export function policy<TModel extends Model<string, any>>(
  modelRef: TModel,
  action: PolicyAction,
  handler: PolicyHandler<TModel['schema']>
) {
  const modelName = modelRef.name;
  const model = modelRegistry.getModel(modelName);

  if (!model) {
    throw new Error(`Cannot define policy for unregistered model "${modelName}".`);
  }

  if (model.policies[action]) {
    console.warn(`WARN: Overwriting existing policy for "${action}" on model "${modelName}".`);
  }

  model.policies[action] = {
    action,
    handler,
    handlerSource: handler.toString(),
  };
}
