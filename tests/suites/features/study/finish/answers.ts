import type { Page } from "@playwright/test";

export function mark(page: Page) {
  return page.evaluate(() => {
    Object.assign(window, { atlasSamePage: true });
  });
}

export function marked(page: Page) {
  return page.evaluate(() => "atlasSamePage" in window);
}
