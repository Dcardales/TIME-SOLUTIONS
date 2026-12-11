import { cp } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import config from '../../astro.config.mjs';

const populated = process.env.E2E_REPAIR_FIXTURE === 'populated';

export default {
  ...config,
  integrations: [
    ...config.integrations,
    ...(populated ? [{
      name: 'repair-fixture-photos',
      hooks: {
        'astro:build:done': ({ dir }) => cp(
          new URL('./repairs/', import.meta.url),
          new URL('images/repairs/', dir),
          { recursive: true },
        ),
      },
    }] : []),
  ],
  vite: {
    ...config.vite,
    resolve: {
      alias: {
        '../../data/repairs': fileURLToPath(new URL('./repairs.ts', import.meta.url)),
      },
    },
  },
};
