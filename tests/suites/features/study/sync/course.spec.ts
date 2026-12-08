import { type Browser, expect, type Page } from "@playwright/test";
import { routes } from "~/features/rendering/routes";
import { enrol } from "~/features/study/support/student";
import { complete } from "~/features/study/support/surprise";
import { test } from "~/platform/hosting/site";

interface Remote {
  collection: string;
  deleted: boolean;
  payload: { value?: Record<string, unknown> } | null;
}

type Site = Parameters<typeof enrol>[1];

const loading = "Carregando o progresso…";

test.use({ reducedMotion: "reduce" });

test("um navegador novo espera o caderno da conta antes do progresso do curso", async ({
  page,
  site,
  browser,
}) => {
  await finish(page, site);
  const fresh = await open(browser, page);

  try {
    await fresh.page.goto(`${site.origin}${routes.curso}`);
    const rail = fresh.page.getByRole("region", { name: "Seu progresso" });
    const meter = fresh.page.getByRole("progressbar", { name: "Aulas concluídas" });
    const stage = fresh.page.locator(".st-directory > summary");

    await expect(rail).toContainText(loading);
    await expect(rail).not.toContainText("%");
    await expect(meter).toHaveCount(0);
    await expect(stage).not.toContainText("concluídas");

    fresh.release();
    await expect(rail).toContainText("100%");
    await expect(rail).not.toContainText(loading);
    await expect(meter).toHaveAttribute("value", "1");
    await expect(stage).toContainText("1/1 concluídas");
    await expect(
      fresh.page.locator("main .masthead").getByRole("link", { name: "Rever o curso" }),
    ).toBeVisible();
  } finally {
    await fresh.close();
  }
});

test("um navegador novo espera o caderno da conta antes do progresso do treino", async ({
  page,
  site,
  browser,
}) => {
  await finish(page, site);
  const fresh = await open(browser, page);

  try {
    await fresh.page.goto(`${site.origin}${routes.matematica}`);
    const head = fresh.page.locator("main .masthead");
    const meter = fresh.page.getByRole("progressbar", { name: "Seu progresso" });
    const checks = fresh.page.getByRole("checkbox", { name: /^Concluir:/ });
    const facts = fresh.page
      .getByRole("region", { name: "Medição" })
      .locator("header .meta");

    await expect(head.locator(".st-progress")).toHaveText(loading);
    await expect(meter).toHaveCount(0);
    await expect(checks).toHaveCount(0);
    await expect(facts).not.toContainText("concluídas");

    fresh.release();
    await expect(meter).toHaveAttribute("value", "1");
    await expect(checks).toHaveCount(1);
    await expect(checks).toBeChecked();
    await expect(facts).toContainText("1/1 concluídas");
    await expect(
      head.getByRole("link", { name: "Escolher outro treino" }),
    ).toBeVisible();
  } finally {
    await fresh.close();
  }
});

async function finish(page: Page, site: Site) {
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

async function synced(page: Page, origin: string) {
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

async function open(browser: Browser, page: Page) {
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
