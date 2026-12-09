import {
  type Browser,
  type BrowserContext,
  expect,
  type Page,
  type TestInfo,
  test,
} from "@playwright/test";
import { notebookSite, type Site, seed } from "~/features/notebook/account/site";
import {
  accountStores,
  lessonPacket,
  type Packet,
} from "~/features/notebook/offline/packets";
import { shelve, traces } from "~/features/notebook/offline/shelf";
import { admit, student } from "~/platform/accounts";

export const empty = "Nenhum conjunto neste aparelho";

export class Device {
  site!: Site;
  context!: BrowserContext;
  page!: Page;
  packet!: Packet;
  ana!: { id: string; token: string };

  async open(browser: Browser, { use }: TestInfo["project"]) {
    this.site = await notebookSite();
    this.context = await browser.newContext({
      viewport: use.viewport,
      hasTouch: use.hasTouch,
    });
    this.page = await this.context.newPage();
    this.ana = await student(this.site);
    await this.download();
  }

  async close() {
    await this.context?.close();
    await this.site?.close();
  }

  async signOut() {
    const { page, site } = this;

    await page.evaluate(() => fetch("/api/student/logout", { method: "POST" }));
    await page.goto(`${site.origin}/entrar`);
    await expect
      .poll(() => traces(page))
      .toEqual({ workers: 0, caches: [], stores: [] });
  }

  private async download() {
    const { context, page, site, ana } = this;

    await admit(context, site, ana.token);
    await page.goto(`${site.origin}/caderno/sem-rede`);
    await expect(page.getByRole("heading", { name: empty })).toBeVisible();
    await seed(page, [
      {
        collection: "note",
        recordId: "nota:ana",
        value: { title: "Nota da Ana", body: "Só a Ana lê esta nota." },
      },
    ]);
    this.packet = await lessonPacket(page);
    await shelve(page, `${accountStores}${ana.id}`, this.packet);
    await page.reload();
    await expect(page.getByRole("link", { name: /^Abrir sem rede/u })).toBeVisible({
      timeout: 30_000,
    });
  }
}

export function useDevice() {
  const device = new Device();

  test.describe.configure({ timeout: 120_000 });
  test.beforeEach(({ browser }, { project }) => device.open(browser, project));
  test.afterEach(() => device.close());

  return device;
}
