import { expect, test } from "@playwright/test";
import { routes } from "~/features/rendering/routes/routes";

const locked = "Disponível depois de concluir a leitura e passar na verificação.";

test("a trilha marca a seção em leitura enquanto a página rola", async ({
  page,
  hasTouch,
}) => {
  test.skip(hasTouch, "No celular a trilha vira um seletor compacto sem as seções.");
  await page.setViewportSize({ width: 1440, height: 700 });
  await page.goto(routes.estrategia);
  const trail = page.getByRole("navigation", { name: "Etapas da estratégia" });
  const theory = trail.getByRole("link", { name: /^Teoria\b/ });
  const first = trail.getByRole("link", { name: /^Ler a legenda/ });
  const second = trail.getByRole("link", { name: /^Comparar distâncias/ });

  await expect(first).toHaveAttribute("aria-current", "location");
  await expect(second).not.toHaveAttribute("aria-current");
  await expect(theory).not.toContainText("seções");

  await page.mouse.wheel(0, 4000);
  await expect(second).toHaveAttribute("aria-current", "location");
  await expect(first).not.toHaveAttribute("aria-current");
  await expect(first).toHaveAccessibleName("Ler a legenda, lida");
  await expect(trail.locator('[data-open] [data-status="read"]')).toHaveCount(1);
  await expect(trail.locator('[data-open] [data-status="current"]')).toHaveCount(1);
  await expect(theory).toContainText("2 de 2 seções");

  await first.click();
  await expect(first).toHaveAttribute("aria-current", "location");
  await expect(page).toHaveURL(/#.+$/);
});

test("a estratégia numera os passos da leitura dentro do painel da etapa", async ({
  page,
}) => {
  await page.goto(routes.estrategia);
  const sections = page.locator(".st-stage-body > article.st-section");
  const marker = sections.first().locator("h2");

  await expect(sections.locator("h2 .st-box-name")).toHaveText([
    "Ler a legenda",
    "Comparar distâncias",
  ]);
  expect(
    await marker.evaluate((node) => getComputedStyle(node, "::before").content),
  ).toContain("counter");
  await expect(page.locator("main .masthead h1")).toHaveText("Interpretar um mapa");
  await expect(page.locator(".st-stage .sheet")).toHaveCount(0);
});

test("a trilha leva às etapas seguintes sem recarregar e explica o bloqueio", async ({
  page,
}) => {
  await page.goto(routes.estrategia);
  await page.evaluate(() => Object.assign(window, { atlasSamePage: true }));
  const trail = page.getByRole("navigation", { name: "Etapas da estratégia" });
  const quick = trail.getByRole("link", { name: /^Aula rápida\b/ });

  await expect(quick).toHaveAccessibleDescription(locked);
  await trail.getByRole("link", { name: /^Exercícios\b/ }).click();
  await expect(page).toHaveURL(/\?modo=exercicios$/);
  await expect(
    page.getByRole("region", { name: "Verificação da estratégia" }),
  ).toBeVisible();
  await quick.click();
  await expect(
    page.getByRole("region", { name: "Liberar a Aula rápida" }),
  ).toBeVisible();
  expect(await page.evaluate(() => "atlasSamePage" in window)).toBe(true);
});
