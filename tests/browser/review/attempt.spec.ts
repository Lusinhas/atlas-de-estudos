import { expect, test } from "@playwright/test";

import { questionId } from "../study/fixture";

test("a revisão registra e conserva apenas a primeira tentativa", async ({ page }) => {
  const clock = new Date("2026-05-07T15:00:00Z");
  await page.clock.setFixedTime(clock);
  await page.goto(`/questoes/${questionId(1)}`);
  await page.getByRole("radio", { name: /Primeira alternativa/ }).check();
  await page.getByRole("button", { name: "Registrar resposta" }).click();
  await page.getByRole("button", { name: /Agendar revisão de frações/i }).click();
  await page.getByRole("link", { name: "Abrir revisão agendada" }).click();

  const consult = page.getByRole("button", { name: "Consultar revisões de hoje" });
  await consult.click();
  await expect(page.getByText("Nenhuma revisão vence hoje.")).toBeVisible();
  await page.clock.setFixedTime(new Date(clock.getTime() + 3 * 86_400_000));
  await consult.click();
  await page.getByRole("radio", { name: /Primeira alternativa/ }).check();
  await page.getByRole("button", { name: "Registrar primeira tentativa" }).click();

  await expect(page.getByText("Reveja a resolução.")).toBeVisible();
  await expect(page.getByRole("radio", { name: /Segunda alternativa/ })).toBeDisabled();
  await page.getByRole("button", { name: "Concluir sessão" }).click();
  await expect(page.getByText("Você terminou esta sessão.")).toBeVisible();
  await page.reload();
  await expect(page.getByText(/Erro na primeira tentativa/)).toBeVisible();
  await consult.click();
  await expect(page.getByText("Nenhuma revisão vence hoje.")).toBeVisible();
});
