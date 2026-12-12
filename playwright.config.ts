import { defineConfig, devices } from '@playwright/test';

// Uses the installed Google Chrome (channel: 'chrome') so no browser download is needed.
export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  reporter: 'list',
  // BASE_URL tests another server (wrangler dev, a preview deploy) instead of astro preview.
  use: { baseURL: process.env.BASE_URL ?? 'http://localhost:4321', channel: 'chrome' },
  webServer: process.env.BASE_URL ? undefined : { command: 'npx astro preview --port 4321', port: 4321, reuseExistingServer: !process.env.CI },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], channel: 'chrome', viewport: { width: 1440, height: 900 } } },
    { name: 'mobile', use: { ...devices['Pixel 7'], channel: 'chrome' } },
  ],
});
