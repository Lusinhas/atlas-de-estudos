import { defineConfig } from "@playwright/test";

const baseURL = process.env.ATLAS_TEST_URL;
const executablePath = process.env.ATLAS_CHROMIUM;

if (!baseURL || !["http:", "https:"].includes(new URL(baseURL).protocol)) {
  throw new Error("Informe a origem HTTP em ATLAS_TEST_URL para a suíte visual.");
}

export default defineConfig({
  testDir: ".",
  testMatch: "*.spec.ts",
  outputDir: "../../.atlas/visual-run",
  snapshotPathTemplate: "../../.atlas/visual-reference/{projectName}/{arg}{ext}",
  updateSnapshots: "none",
  timeout: 45_000,
  workers: 2,
  expect: {
    timeout: 10_000,
    toHaveScreenshot: {
      animations: "disabled",
      caret: "hide",
      scale: "css",
      threshold: 0.005,
      maxDiffPixels: 0,
    },
  },
  use: {
    baseURL,
    browserName: "chromium",
    colorScheme: "light",
    deviceScaleFactor: 1,
    locale: "pt-BR",
    timezoneId: "America/Sao_Paulo",
    serviceWorkers: "block",
    launchOptions: executablePath ? { executablePath } : {},
  },
  projects: [
    { name: "desktop", use: { viewport: { width: 1280, height: 900 } } },
    { name: "mobile", use: { viewport: { width: 390, height: 844 }, hasTouch: true } },
  ],
});
