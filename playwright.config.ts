import { defineConfig, devices } from "@playwright/test";

import { hasDatabase } from "./tests/inputs";
import { origin as baseURL } from "./tests";

export default defineConfig({
  testDir: "./tests/browser",
  testMatch: "**/*.spec.ts",
  fullyParallel: true,
  forbidOnly: true,
  workers: 2,
  retries: 0,
  reporter: [["list"], ["html", { open: "never" }]],
  use: { baseURL, locale: "pt-BR", trace: "off", screenshot: "off", video: "off" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
  webServer: hasDatabase
    ? {
        command: "bun tests/runtime/launch/index.ts --serve",
        url: baseURL + "/api/saude",
        reuseExistingServer: false,
        gracefulShutdown: { signal: "SIGTERM", timeout: 5_000 },
        timeout: 60_000,
      }
    : undefined,
});
