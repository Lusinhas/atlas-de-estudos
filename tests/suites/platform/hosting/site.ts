import { test as browser } from "@playwright/test";
import { closeBrowser, fixture } from "./index";

export const test = browser.extend<{
  catalog: boolean;
  accessRequired: boolean;
  site: Awaited<ReturnType<typeof fixture>>;
}>({
  catalog: [true, { option: true }],
  accessRequired: [false, { option: true }],
  site: [
    async ({ page, catalog, accessRequired }, use) => {
      const site = await fixture(0, catalog, accessRequired);
      try {
        await use(site);
      } finally {
        await closeBrowser(page, site);
      }
    },
    { timeout: 30_000 },
  ],
});
