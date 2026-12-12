import { availableParallelism } from "node:os";
import { defineConfig } from "@playwright/test";
import {
  chromiumOptions,
  fixtureReady,
  localOrigin,
} from "./suites/platform/hosting/local";

const port = Bun.env.ATLAS_TEST_PORT || "8791";
const baseURL = localOrigin(Bun.env.ATLAS_TEST_URL || `http://127.0.0.1:${port}`);
const once = [
  "**/platform/health/readiness.spec.ts",
  "**/features/enrollment/{open,policy}/*.spec.ts",
  "**/features/recovery/availability.spec.ts",
  "**/features/recovery/presentation.spec.ts",
  "**/features/brand/access/*.spec.ts",
  "**/features/entry/sections/*.spec.ts",
  "**/features/disciplines/editor/{errors,upload}.spec.ts",
  "**/features/disciplines/catalog/*.spec.ts",
  "**/features/entry/editor/*.spec.ts",
  "**/features/practice/order/*.spec.ts",
  "**/features/notebook/live/devices.spec.ts",
  "**/features/notebook/privacy/*.spec.ts",
];

export default defineConfig({
  testDir: "suites",
  globalSetup: "./suites/platform/database/index.ts",
  testMatch: "**/*.spec.ts",
  forbidOnly: Boolean(Bun.env.CI),
  snapshotPathTemplate: "{testDir}/{testFileDir}/snapshots/{projectName}/{arg}{ext}",
  updateSnapshots: "none",
  fullyParallel: true,
  workers: Math.min(4, availableParallelism()),
  use: {
    baseURL,
    locale: "pt-BR",
    timezoneId: "America/Sao_Paulo",
    trace: "retain-on-failure",
    reducedMotion: "reduce",
    screenshot: "only-on-failure",
    launchOptions: chromiumOptions,
  },
  projects: [
    {
      name: "computador",
      grepInvert: /@celular/,
      use: { viewport: { width: 1440, height: 900 } },
    },
    {
      name: "celular",
      testIgnore: once,
      use: { viewport: { width: 390, height: 844 }, hasTouch: true },
    },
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
