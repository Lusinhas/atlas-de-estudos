import type { Browser, Page } from "@playwright/test";

export interface Remote {
  id: string;
  collection: string;
  deleted: boolean;
  payload: { value?: Record<string, unknown> } | null;
}

export async function secondDevice(browser: Browser, page: Page) {
  const width = page.viewportSize()?.width ?? 0;
  const context = await browser.newContext({
    locale: "pt-BR",
    reducedMotion: "reduce",
    viewport: page.viewportSize(),
    hasTouch: width < 720,
  });

  await context.addCookies(await page.context().cookies());

  const fresh = await context.newPage();
  const release = await holdPull(fresh);

  return { context, page: fresh, release };
}

export async function serverRecords(page: Page, origin: string) {
  const response = await page.request.get(`${origin}/api/notebook/changes`);
  const { records } = (await response.json()) as { records: Remote[] };

  return records.filter((record) => !record.deleted);
}

export async function holdPull(page: Page) {
  const gate = Promise.withResolvers<void>();

  await page.route("**/api/notebook/changes**", async (route) => {
    if (route.request().method() === "GET") {
      await gate.promise;
    }

    await route.continue();
  });

  return () => gate.resolve();
}
