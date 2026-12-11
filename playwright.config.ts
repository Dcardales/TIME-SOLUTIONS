import { defineConfig } from '@playwright/test';
import { fixtureOrigin, fixtureWhatsApp, pagesUrl, projectUrl, repairsFixtureUrl, rootUrl } from './tests/e2e/targets';

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 60_000,
  use: {
    baseURL: rootUrl,
    reducedMotion: 'reduce',
    trace: 'retain-on-failure',
    launchOptions: { timeout: 60_000 },
  },
  projects: [
    { name: 'chromium', use: { browserName: 'chromium' } },
    // Keep WebKit's process and page lifecycle serial in constrained runners.
    // Chromium remains parallel; no retries are used to hide browser failures.
    { name: 'webkit', use: { browserName: 'webkit' }, workers: 1 },
  ],
  workers: 2,
  webServer: [rootUrl, projectUrl, pagesUrl, repairsFixtureUrl].map((url) => {
    const { hostname, port, pathname } = new URL(url);
    const root = pathname === '/';
    const withRepairs = url === repairsFixtureUrl;
    const outDir = `.cache/e2e/${withRepairs ? 'repair-fixtures' : root ? 'root' : pathname.slice(1, -1)}`;
    const config = root || withRepairs ? ' --config tests/fixtures/astro.repairs.config.mjs' : '';
    return {
      command: `npm run build -- --outDir ${outDir}${config} && npm run preview -- --outDir ${outDir} --host ${hostname} --port ${port} --ignore-lock`,
      env: {
        SITE_URL: root ? '' : fixtureOrigin,
        SITE_BASE: pathname,
        ...(url === pagesUrl ? {} : { PUBLIC_WHATSAPP: root ? '' : fixtureWhatsApp }),
        E2E_REPAIR_FIXTURE: withRepairs ? 'populated' : 'empty',
        ASTRO_TELEMETRY_DISABLED: '1',
      },
      url,
      timeout: 120_000,
      stdout: 'pipe',
    };
  }),
});
