import { availableParallelism } from "node:os";
import { defineConfig } from "@playwright/test";
import { chromiumOptions } from "./suites/appearance/visual/capture/browser";
import { fixtureReady, localOrigin } from "./suites/platform/hosting/local";

const port = Bun.env.ATLAS_TEST_PORT || "8791";
const baseURL = localOrigin(Bun.env.ATLAS_TEST_URL || `http://127.0.0.1:${port}`);

export default defineConfig({
  testDir: "suites",
  globalSetup: "./suites/platform/database/index.ts",
  testMatch: "**/*.spec.ts",
  forbidOnly: Boolean(Bun.env.CI),
  snapshotPathTemplate: "{testDir}/appearance/snapshots/{projectName}/{arg}{ext}",
  updateSnapshots: "none",
  fullyParallel: true,
  workers: Math.min(4, availableParallelism()),
  use: {
    baseURL,
    locale: "pt-BR",
    timezoneId: "America/Sao_Paulo",
    trace: "retain-on-failure",
    launchOptions: chromiumOptions,
  },
  projects: [
    { name: "computador", use: { viewport: { width: 1440, height: 900 } } },
    { name: "celular", use: { viewport: { width: 390, height: 844 }, hasTouch: true } },
  ],
  webServer: Bun.env.ATLAS_TEST_URL
    ? undefined
    : {
        command: "bun suites/platform/hosting/browser.ts",
        wait: { stdout: new RegExp(`^${fixtureReady}$`, "m") },
        timeout: 90_000,
        env: { PORT: port },
      },
});
