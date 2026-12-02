import { defineConfig, devices } from '@playwright/test';
const basePath = `/${(process.env.BASE_PATH || '').replace(/^\/+|\/+$/g, '')}`.replace(/^\/$/, '');
const baseURL = `http://127.0.0.1:4175${basePath}/`;

export default defineConfig({
  testDir: './tests/browser',
  use: { baseURL, browserName: 'chromium' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['iPhone 13'], defaultBrowserType: 'chromium' } },
  ],
  webServer: { command: 'npm run preview -- --host 127.0.0.1 --port 4175', url: baseURL, reuseExistingServer: false, timeout: 120000 },
});
