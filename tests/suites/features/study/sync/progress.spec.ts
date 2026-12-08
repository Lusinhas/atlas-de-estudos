import { expect, type Page, type Response } from "@playwright/test";
import { routes } from "~/features/rendering/routes";
import { enrol } from "~/features/study/support/student";
import { test } from "~/platform/hosting/site";

test("um navegador novo espera o caderno da conta antes de mostrar o progresso", async ({
  page,
  site,
  browser,
}) => {
  await enrol(page, site);
  await page.goto(`${site.origin}${routes.leitura}`);
  const sent = page.waitForResponse(sync("POST"));
  await page.getByRole("button", { name: "Concluir sem verificar" }).click();
  await expect(
    page.getByRole("button", { name: "Concluída", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await sent;

  const other = await browser.newContext({
    locale: "pt-BR",
    viewport: page.viewportSize(),
    hasTouch: (page.viewportSize()?.width ?? 0) < 720,
  });

  try {
    await other.addCookies(await page.context().cookies());
    const fresh = await other.newPage();
    const release = await holdPull(fresh);
    await fresh.goto(`${site.origin}${routes.leitura}`);
    const trail = fresh.getByRole("navigation", { name: "Etapas da aula" });
    const ending = fresh.getByRole("region", { name: "Ao terminar a leitura" });

    await expect(trail.getByText("Carregando o progresso…")).toBeVisible();
    await expect(trail.getByText("0 de 4 etapas")).toHaveCount(0);
    await expect(ending.getByText("Consultando o seu caderno…")).toBeVisible();
    await expect(ending.getByText("Pendente")).toHaveCount(0);

    release();
    await expect(trail.getByText("2 de 4 etapas")).toBeVisible();
    await expect(trail.getByText("50%")).toBeVisible();
    await expect(
      fresh.getByRole("button", { name: "Concluída", exact: true }),
    ).toHaveAttribute("aria-pressed", "true");
  } finally {
    await other.close();
  }
});

test("o leitor aberto recebe a leitura concluída em outro aparelho da conta", async ({
  page,
  site,
  browser,
}) => {
  await enrol(page, site);
  await page.goto(`${site.origin}${routes.leitura}`);
  const trail = page.getByRole("navigation", { name: "Etapas da aula" });
  await expect(trail.getByText("0 de 4 etapas")).toBeVisible();

  const other = await browser.newContext({ locale: "pt-BR" });

  try {
    await other.addCookies(await page.context().cookies());
    const second = await other.newPage();
    await second.goto(`${site.origin}${routes.leitura}`);
    const sent = second.waitForResponse(sync("POST"));
    await second.getByRole("button", { name: "Concluir sem verificar" }).click();
    await sent;
  } finally {
    await other.close();
  }

  await expect(trail.getByText("2 de 4 etapas")).toBeVisible({ timeout: 15_000 });
  await expect(
    page.getByRole("button", { name: "Concluída", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
});

function sync(method: string) {
  return (response: Response) =>
    response.url().includes("/api/notebook/changes") &&
    response.request().method() === method &&
    response.ok();
}

async function holdPull(page: Page) {
  const gate = Promise.withResolvers<void>();

  await page.route("**/api/notebook/changes**", async (route) => {
    if (route.request().method() === "GET") {
      await gate.promise;
    }

    await route.continue();
  });

  return () => gate.resolve();
}
