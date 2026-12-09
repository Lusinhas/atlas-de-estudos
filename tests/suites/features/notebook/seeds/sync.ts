import { type Browser, type BrowserContext, expect, type Page } from "@playwright/test";
import { type Site, seed } from "~/features/notebook/account/site";
import { activity, lesson, mistake } from "./records";

export async function pushed(page: Page, site: Site) {
  await page.goto(`${site.origin}/caderno`);
  await seed(page, [lesson, activity, ...mistake]);
  await page.reload();
  await expect
    .poll(() => stored(page, lesson.recordId), {
      message: "Os registros semeados não chegaram ao caderno da conta.",
      timeout: 15_000,
    })
    .toBe(true);
}

export async function freshPage(browser: Browser, page: Page, context: BrowserContext) {
  const width = page.viewportSize()?.width ?? 0;
  const other = await browser.newContext({
    locale: "pt-BR",
    viewport: page.viewportSize(),
    hasTouch: width < 720,
  });
  await other.addCookies(await context.cookies());
  const fresh = await other.newPage();
  const release = await holdPull(fresh);

  return { other, fresh, release };
}

export function stored(page: Page, id: string) {
  return page.evaluate(async (recordId) => {
    const owner = document.documentElement.dataset.student ?? "";
    const response = await fetch("/api/notebook/changes?limit=100", {
      cache: "no-store",
      headers: { "x-atlas-student": owner },
    });

    return response.ok && (await response.text()).includes(recordId);
  }, id);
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
