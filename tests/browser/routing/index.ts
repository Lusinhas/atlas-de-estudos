import type { Page } from "@playwright/test";

export function dataHints(page: Page) {
  return page.locator('link[rel="prefetch"][as="fetch"][href*=".data"]');
}
