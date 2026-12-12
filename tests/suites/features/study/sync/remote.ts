import { type Browser, expect, type Page } from "@playwright/test";
import { routes } from "~/features/rendering/routes/routes";
import { complete } from "~/features/study/support/surprise";
import { enrol } from "~/platform/accounts";

export interface Remote {
  collection: string;
  deleted: boolean;
  payload: { value?: Record<string, unknown> } | null;
}

export type Site = Parameters<typeof enrol>[1];

export const loading = "Carregando o progresso…";

export async function finish(page: Page, site: Site) {
  await enrol(page, site);
  await page.goto(`${site.origin}${routes.leitura}`);
  await complete(page);
  await page.goto(`${site.origin}${routes.matematica}`);
  const check = page.getByRole("checkbox", { name: /^Concluir:/ }).first();
  await check.check();
  await expect(check).toBeChecked();
  await expect
    .poll(() => synced(page, site.origin), { timeout: 15_000 })
    .toEqual({ lesson: true, training: true });
}

export async function synced(page: Page, origin: string) {
  const response = await page.request.get(`${origin}/api/notebook/changes`);
  const { records } = (await response.json()) as { records: Remote[] };
  const values = records
    .filter((record) => record.collection === "progress" && !record.deleted)
    .map((record) => record.payload?.value ?? {});

  return {
    lesson: values.some((value) => !!value.lessonId),
    training: values.some((value) => !!value.trainingId),
  };
}

export async function open(browser: Browser, page: Page) {
  const context = await browser.newContext({
    locale: "pt-BR",
    reducedMotion: "reduce",
    viewport: page.viewportSize(),
    hasTouch: (page.viewportSize()?.width ?? 0) < 720,
  });
  await context.addCookies(await page.context().cookies());
  const fresh = await context.newPage();
  const gate = Promise.withResolvers<void>();

  await fresh.route("**/api/notebook/changes**", async (route) => {
    if (route.request().method() === "GET") {
      await gate.promise;
    }

    await route.continue();
  });

  return { page: fresh, release: () => gate.resolve(), close: () => context.close() };
}
