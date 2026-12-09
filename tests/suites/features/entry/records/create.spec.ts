import { expect, type Page } from "@playwright/test";
import { enterTeam } from "~/platform/accounts";
import { test } from "~/platform/hosting/site";

test.use({ trace: "off", video: "off", screenshot: "off" });

test("toda coleção cria registros pela ação do cabeçalho e pela visão geral", async ({
  page,
  site,
}) => {
  await enterTeam(page, site);
  await page.goto(`${site.origin}/admin`);

  for (const name of ["Instituições", "Arquivos", "Questões"]) {
    await expect(
      page.getByRole("link", { name: `Criar registro em ${name}` }),
    ).toBeVisible();
  }

  await page.getByRole("link", { name: "Criar registro em Instituições" }).click();
  await expect(page).toHaveURL(/\/admin\/instituicoes#criar$/);
  const panel = page.getByRole("region", { name: "Nova instituição" });
  const create = page.getByRole("link", { name: "Criar registro", exact: true });
  await expect(panel).toBeVisible();
  await expect(
    page.locator("summary", { hasText: "Cadastrar instituição" }),
  ).toHaveCount(0);

  await panel.getByRole("button", { name: "Cancelar" }).click();
  await expect(panel).toHaveCount(0);
  await expect(page).toHaveURL(/\/admin\/instituicoes$/);
  await expect(create).toBeFocused();
  await create.click();
  await expect(panel).toBeVisible();
  await expect(page.getByRole("heading", { name: "Nova instituição" })).toBeFocused();
  await expect(panel.getByLabel("Nome completo")).toBeVisible();

  await page.goto(`${site.origin}/admin/arquivos`);
  await expect(page.getByRole("region", { name: "Novo arquivo" })).toHaveCount(0);
  await page.getByRole("link", { name: "Criar registro", exact: true }).click();
  await expect(page.getByRole("region", { name: "Novo arquivo" })).toBeVisible();

  await page.goto(`${site.origin}/admin/questoes/novo`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Nova questão");
});

test("o cadastro desenrola em altura e a lista abaixo desce e sobe sem salto", async ({
  page,
  site,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await enterTeam(page, site);
  await page.goto(`${site.origin}/admin/instituicoes`);
  const panel = page.getByRole("region", { name: "Nova instituição" });

  await track(page);
  await page.getByRole("link", { name: "Criar registro", exact: true }).click();
  await expect(panel).toBeVisible();
  expectGlide(await positions(page));

  await track(page);
  await panel.getByRole("button", { name: "Cancelar" }).click();
  await expect(panel).toHaveCount(0);
  expectGlide(await positions(page));
});

test("o cadastro recolhido não soma espaço acima da lista", async ({ page, site }) => {
  await enterTeam(page, site);
  await page.goto(`${site.origin}/admin/instituicoes`);
  const list = page.locator(".editor-catalog > .settings-section");
  const closed = await listTop(list);

  await page.getByRole("link", { name: "Criar registro", exact: true }).click();
  await expect(page.getByRole("region", { name: "Nova instituição" })).toBeVisible();
  await page.locator(".editor-fold").evaluate((fold: HTMLElement) => {
    fold.style.transition = "none";
    fold.dataset.closing = "";
  });

  expect(await listTop(list)).toBe(closed);
});

function listTop(list: ReturnType<Page["locator"]>) {
  return list.evaluate((node) =>
    Math.round(node.getBoundingClientRect().top + scrollY),
  );
}

async function track(page: Page) {
  await page.evaluate(() => {
    const list = document.querySelector(".editor-catalog > .settings-section");
    const seen: number[] = [];
    const recorded = Promise.withResolvers<number[]>();
    const start = performance.now();
    const tick = () => {
      seen.push(Math.round(list?.getBoundingClientRect().top ?? 0));
      if (performance.now() - start < 800) {
        requestAnimationFrame(tick);
      } else {
        recorded.resolve(seen);
      }
    };

    Object.assign(window, { seen: recorded.promise });
    requestAnimationFrame(tick);
  });
}

function positions(page: Page) {
  return page.evaluate(() => (window as unknown as { seen: Promise<number[]> }).seen);
}

function expectGlide(seen: number[]) {
  const steps = seen.slice(1).map((value, index) => Math.abs(value - seen[index]));
  const travel = Math.abs((seen.at(-1) ?? 0) - seen[0]);

  expect(travel).toBeGreaterThan(100);
  expect(Math.max(...steps)).toBeLessThan(travel * 0.6);
  expect(steps.filter((step) => step > 0).length).toBeGreaterThanOrEqual(4);
}
