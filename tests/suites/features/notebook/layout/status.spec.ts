import { type Browser, expect, type Page, test } from "@playwright/test";
import {
  enter,
  notebookSite,
  type Site,
  student,
} from "~/features/notebook/account/site";

let site: Site;

test.beforeAll(async () => {
  site = await notebookSite();
});

test.afterAll(() => site?.close());

const tablet = { width: 820, height: 900 };

test("o estado da sincronização chega sem mover as abas", async ({
  browser,
  hasTouch,
}) => {
  test.skip(hasTouch, "No celular, o estado mostra só o ícone.");

  const { token } = await student(site);
  const [server, synced] = await Promise.all([
    open(browser, token, false),
    open(browser, token, true),
  ]);

  try {
    const first = await row(server);
    await expect(synced.locator(".nb-sync")).toHaveAttribute("title", /^Sincronizado/u);

    expect(first.label).toBe("Conectando");
    expect(await row(synced)).toEqual({ ...first, label: "Sincronizado" });
  } finally {
    await Promise.all([server.context().close(), synced.context().close()]);
  }
});

async function open(browser: Browser, token: string, javaScriptEnabled: boolean) {
  const context = await browser.newContext({ viewport: tablet, javaScriptEnabled });
  await enter(context, site, token);

  const page = await context.newPage();
  await page.goto(`${site.origin}/caderno`);

  return page;
}

function row(page: Page) {
  return page.evaluate(async () => {
    await document.fonts.ready;

    const tabs = document.querySelector<HTMLElement>(".nb-tabs");
    const sync = document.querySelector<HTMLElement>(".nb-sync");
    const label = sync?.querySelector(".nb-sync-short")?.textContent;

    return { height: tabs?.offsetHeight, width: sync?.offsetWidth, label };
  });
}
