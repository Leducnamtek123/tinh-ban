import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:3417";

export default defineConfig({
  testDir: "./tests",
  workers: 1,
  retries: 0,
  forbidOnly: true,
  use: {
    baseURL,
    channel: process.env.CI ? "chromium" : "chrome",
    contextOptions: { reducedMotion: "reduce" },
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  },
  webServer: {
    command: "npm start -- --port 3417",
    env: { TINHBAN_ACCOUNTS_DB: "test-results/accounts.sqlite3" },
    url: baseURL,
    timeout: 90_000,
    reuseExistingServer: false,
  },
});
