import { defineConfig } from "@playwright/test";
import { chromiumOptions } from "./src/appearance/visual/capture/browser";
import { localOrigin } from "./src/platform/hosting/local";

const port = Bun.env.ATLAS_TEST_PORT || "8791";
const baseURL = localOrigin(Bun.env.ATLAS_TEST_URL || `http://127.0.0.1:${port}`);

export default defineConfig({
  testDir: "src",
  testMatch: "**/*.spec.ts",
  forbidOnly: Boolean(Bun.env.CI),
  snapshotPathTemplate: "{testDir}/appearance/snapshots/{projectName}/{arg}{ext}",
  updateSnapshots: "none",
  workers: 2,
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
        command: "bun src/platform/hosting/browser.ts",
        url: `${baseURL}/api/health`,
        timeout: 90_000,
        env: { PORT: port },
        reuseExistingServer: false,
      },
});
