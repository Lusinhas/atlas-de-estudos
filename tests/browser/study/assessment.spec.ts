import { expect, test } from "@playwright/test";

import { lesson } from "./fixture";

test("corrige as três respostas da verificação pelo backend", async ({ page }) => {
  await page.goto("/aulas/matematica/fracoes?modo=exercicios");
  await page.getByRole("button", { name: "Iniciar verificação" }).click();
  const next = page.getByRole("button", { name: "Próxima questão" });

  await expect(next).toBeDisabled();
  await page.getByRole("radio", { name: "A 2", exact: true }).check();
  await next.click();
  await page.getByRole("radio", { name: "B 4", exact: true }).check();
  await next.click();
  const correct = page.getByRole("button", { name: "Corrigir respostas" });
  await expect(correct).toBeDisabled();
  await page.getByRole("radio", { name: "A 6", exact: true }).check();

  const graded = page.waitForResponse((response) => {
    const url = new URL(response.url());
    return (
      url.pathname === `/api/assessments/${lesson}` &&
      response.request().method() === "POST"
    );
  });
  await correct.click();
  const response = await graded;
  expect(response.ok()).toBe(true);
  expect(await response.json()).toMatchObject({ correct: 3, total: 3, passed: true });
  await expect(page.getByText("3 de 3 respostas corretas.")).toBeVisible();
});
