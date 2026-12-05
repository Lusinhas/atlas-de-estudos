import { expect, test } from "@playwright/test";

import { questionId } from "./fixture";

test("o servidor abre o acervo e mantém a pesquisa na URL", async ({ page }) => {
  const response = await page.goto("/aulas");
  expect(response?.ok()).toBe(true);
  const html = await response?.text();
  expect(html).toContain("Biblioteca de aulas");
  expect(html).toContain("Buscar aulas");

  await page.getByPlaceholder("Tema ou título da aula").fill("frações");
  await page.getByRole("button", { name: "Buscar aulas" }).click();
  await expect(page).toHaveURL(/\/aulas\?busca=fra%C3%A7%C3%B5es/);
  await expect(
    page.locator('main a[href="/aulas/matematica/fracoes"]').first(),
  ).toBeVisible();

  await page
    .getByRole("navigation", { name: "Seções de estudo" })
    .getByRole("link", { name: "Provas", exact: true })
    .click();
  await expect(page).toHaveURL(/\/provas$/);
  await expect(page.locator('main a[href="/simulados"]').first()).toBeVisible();
});

test("revela as pistas uma de cada vez, sem adiantar a resolução", async ({ page }) => {
  await page.goto(`/questoes/${questionId(1)}`);
  const first = page.getByText("Isole a incógnita.");
  const next = page.getByText("Substitua o valor encontrado.");
  await expect(first).toBeHidden();
  await expect(next).toBeHidden();

  await page.getByRole("button", { name: "Revelar primeira pista" }).click();
  await expect(first).toBeVisible();
  await expect(next).toBeHidden();

  await page.getByRole("button", { name: "Revelar próxima pista" }).click();
  await expect(next).toBeVisible();
  const explanation = page.getByText("A alternativa B resolve a equação.");
  await expect(explanation).toBeHidden();
  await page.locator(".answerDisclosure summary").click();
  await expect(explanation).toBeVisible();
});

test("permite conferir a resolução de uma questão sem pistas", async ({ page }) => {
  await page.goto(`/questoes/${questionId(2)}`);

  await expect(page.getByRole("button", { name: /Revelar.*pista/ })).toHaveCount(0);
  await page.locator(".answerDisclosure summary").click();
  await expect(page.getByText("A alternativa B resolve a equação.")).toBeVisible();
});
