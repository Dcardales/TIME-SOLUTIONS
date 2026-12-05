import { createRequire, registerHooks } from 'node:module';
import { pathToFileURL } from 'node:url';

// Optional local build setup for Linux x64 CPUs without BMI2.
const resolveFromCache = createRequire(new URL('../.cache/astro-wasi/package.json', import.meta.url));

try {
  const binding = pathToFileURL(resolveFromCache.resolve('@astrojs/compiler-binding-wasm32-wasi')).href;

  registerHooks({
    resolve(specifier, context, nextResolve) {
      if (specifier === '@astrojs/compiler-binding') {
        return { url: binding, format: 'commonjs', shortCircuit: true };
      }
      return nextResolve(specifier, context);
    },
  });
} catch (error) {
  if (error?.code !== 'MODULE_NOT_FOUND') throw error;
}
