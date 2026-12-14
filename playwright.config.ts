import { defineConfig, devices } from '@playwright/test';

const PORT = 4329;

/** The three reference viewports used by the research screenshots (crawl-verification.md). */
export const VIEWPORTS = {
  desktop: { width: 1440, height: 900 },
  tablet: { width: 820, height: 1180 },
  mobile: { width: 390, height: 844 },
} as const;

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  /*
   * 2 workers (measured 2026-12-14 on an 8-thread machine): the default (half the cores, 4)
   * ran the suite in 15 min with random 30 s timeouts, because each page decodes background
   * video and renders backdrop blur. 2 workers: 6.4 min, no timeouts. Override with --workers.
   */
  workers: 2,
  reporter: [['list']],
  use: { baseURL: `http://localhost:${PORT}` },
  webServer: {
    command: `npx astro preview --port ${PORT}`,
    url: `http://localhost:${PORT}/_styleguide`,
    reuseExistingServer: !process.env.CI,
  },
  projects: Object.entries(VIEWPORTS).map(([name, viewport]) => ({
    name,
    use: { ...devices['Desktop Chrome'], viewport, deviceScaleFactor: 1 },
  })),
});
