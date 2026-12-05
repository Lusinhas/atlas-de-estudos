import { defineConfig, devices } from "@playwright/test";

const baseURL = process.env.ATLAS_TEST_URL ?? "http://127.0.0.1:8790";
const executablePath = process.env.ATLAS_CHROMIUM;

export default defineConfig({
  testDir: "./browser",
  timeout: 30_000,
  workers: 2,
  use: {
    baseURL,
    trace: "retain-on-failure",
    launchOptions: executablePath ? { executablePath } : {},
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
  webServer: process.env.ATLAS_TEST_URL
    ? undefined
    : {
        command: "node --experimental-strip-types browser/host/index.ts",
        url: `${baseURL}/api/health`,
        reuseExistingServer: false,
        timeout: 90_000,
      },
});
