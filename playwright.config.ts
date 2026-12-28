import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests/visual',
  fullyParallel: false,
  retries: 0,
  use: {
    baseURL: process.env.WEBFLOW_SITE_URL || 'https://your-site.webflow.io',
    viewport: { width: 1440, height: 900 },
  },
  expect: {
    toHaveScreenshot: {
      maxDiffPixelRatio: 0.02,
      threshold: 0.2,
      animations: 'disabled',
    },
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    // Opt-in (WEBKIT=1), so nobody needs WebKit installed for the default run.
    ...(process.env.WEBKIT
      ? [{ name: 'webkit', testMatch: ['*.webkit.ts', 'form-dropdowns.spec.ts', 'perfect-venue-form.spec.ts', 'handwriting-flash.spec.ts'], use: { ...devices['Desktop Safari'] } }]
      : []),
  ],
});
