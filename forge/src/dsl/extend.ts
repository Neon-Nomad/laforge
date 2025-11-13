
import { modelRegistry } from '../compiler/registry';
import { Model, ExtensionHandler } from '../compiler/types';

function stringifyMethod(name: string, fn: Function): string {
    const source = fn.toString();
    // Arrow function: `(ctx, id) => { ... }` or with async
    if (/^(async )?\(/.test(source)) {
        return `async ${name}${source}`;
    }
    // Standard function: `function(ctx, id) { ... }` or `async function(ctx, id) { ... }`
    if (source.startsWith('function') || source.startsWith('async function')) {
        return source.replace(/^async function ?/, `async ${name}`).replace(/^function ?/, `${name}`);
    }
    // Class method shorthand: `myMethod(ctx, id) { ... }`
    return source;
}

export function extend<TModel extends Model<string, any>>(
  modelRef: TModel,
  methods: Record<string, ExtensionHandler>
) {
  const model = modelRegistry.getModel(modelRef.name);
  if (!model) {
    throw new Error(`Cannot extend unregistered model "${modelRef.name}".`);
  }
  for (const [name, handler] of Object.entries(methods)) {
    model.extensions.push({
      name,
      handler,
      handlerSource: stringifyMethod(name, handler),
    });
  }
}
