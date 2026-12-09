import { expect, test } from "@playwright/test";
import { routes } from "~/features/rendering/routes/routes";

test("a questão de origem sem fonte aparece no cabeçalho do exemplo sem destino", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(routes.exemplos);
  const example = page.getByRole("region", { name: "Exemplo adaptado de vestibular" });
  const origin = example.locator(".st-part-head .st-origin");

  await expect(origin).toHaveText("Baseado em BL 2026 Questão 1");
  await expect(origin.locator(".meta > span").last()).toHaveText("Questão 1");
  expect(
    await origin
      .locator(".meta > span")
      .last()
      .evaluate((node) => getComputedStyle(node, "::before").content),
  ).toMatch(/^"·"/);
  await expect(example.getByRole("link")).toHaveCount(0);
  await expect(origin.locator("[target]")).toHaveCount(0);

  const title = await example.locator(".st-box-title").boundingBox();
  const line = await origin.boundingBox();
  expect(Math.abs((title?.x ?? 0) - (line?.x ?? 1))).toBeLessThan(1);
});

test("o ponto de partida e a resposta ficam em caixas próprias do exemplo", async ({
  page,
}) => {
  await page.goto(routes.exemplos);
  const example = page.getByRole("region", { name: "Exemplo adaptado de vestibular" });
  const hint = example.locator(".st-hint");

  await expect(hint).toContainText("Ponto de partida");
  await expect(hint).toHaveCSS("border-top-style", "solid");
  await example.getByText("Ver resolução e resposta", { exact: true }).click();
  await expect(example.locator(".st-steps li")).toHaveText([
    "Multiplique pela escala.",
  ]);
  await expect(example.locator(".st-answer")).toContainText("Dez metros.");
});
