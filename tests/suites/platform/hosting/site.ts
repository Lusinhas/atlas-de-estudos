import { test as browser } from "@playwright/test";
import { closeBrowser, fixture } from "./index";
import { onLocalhost } from "./local";

export const test = browser.extend<{
  catalog: boolean;
  accessRequired: boolean;
  localhost: boolean;
  site: Awaited<ReturnType<typeof fixture>>;
}>({
  catalog: [true, { option: true }],
  accessRequired: [false, { option: true }],
  localhost: [false, { option: true }],
  site: [
    async ({ page, catalog, accessRequired, localhost }, use) => {
      const site = await fixture(0, catalog, accessRequired);
      const origin = localhost ? onLocalhost(site.origin) : site.origin;
      try {
        await use({ ...site, origin });
      } finally {
        await closeBrowser(page, site);
      }
    },
    { timeout: 30_000 },
  ],
});
