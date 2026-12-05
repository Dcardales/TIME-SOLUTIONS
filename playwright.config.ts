import { defineConfig } from '@playwright/test';

const root = 'http://127.0.0.1:4321';
const project = 'http://127.0.0.1:4322';
const base = '/time-solutions-web';

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 60_000,
  use: {
    baseURL: root,
    reducedMotion: 'reduce',
    trace: 'retain-on-failure',
    launchOptions: { timeout: 60_000 },
  },
  projects: [
    { name: 'chromium', use: { browserName: 'chromium' } },
    { name: 'webkit', use: { browserName: 'webkit' } },
  ],
  workers: 2,
  webServer: [
    {
      command: 'npm run build -- --outDir .cache/e2e/root && npm run preview -- --outDir .cache/e2e/root --host 127.0.0.1 --port 4321 --ignore-lock',
      env: { SITE_URL: '', SITE_BASE: '', PUBLIC_WHATSAPP: 'disabled', ASTRO_TELEMETRY_DISABLED: '1' },
      url: root,
      timeout: 120_000,
      stdout: 'pipe',
    },
    {
      command: 'npm run build -- --outDir .cache/e2e/project && npm run preview -- --outDir .cache/e2e/project --host 127.0.0.1 --port 4322 --ignore-lock',
      env: {
        SITE_URL: 'https://example.invalid',
        SITE_BASE: base,
        PUBLIC_WHATSAPP: '+1 (202) 555-0142',
        ASTRO_TELEMETRY_DISABLED: '1',
      },
      url: `${project}${base}/`,
      timeout: 120_000,
      stdout: 'pipe',
    },
  ],
});
