import { expect, test } from "@playwright/test";

import { questionId } from "../study/fixture";

test("agenda três datas reais e exclui as questões já respondidas", async ({
  page,
}) => {
  const clock = new Date("2026-05-07T15:00:00Z");
  await page.clock.setFixedTime(clock);
  await page.goto(`/questoes/${questionId(2)}`);
  await page.getByRole("radio", { name: /Segunda alternativa/ }).check();
  await page.getByRole("button", { name: "Registrar resposta" }).click();
  await expect(page.getByText("Você acertou!")).toBeVisible();

  await page.goto(`/questoes/${questionId(1)}`);
  await page.getByLabel("Revisar depois").check();
  await page.getByRole("radio", { name: /Primeira alternativa/ }).check();
  await page.getByRole("button", { name: "Registrar resposta" }).click();
  await page.getByRole("button", { name: /Agendar revisão de frações/i }).click();
  await page.getByRole("link", { name: "Abrir revisão agendada" }).click();

  const calendar = page
    .locator("section")
    .filter({ has: page.getByRole("heading", { name: "Seu calendário" }) });
  await expect(calendar.getByRole("listitem")).toHaveCount(3);
  await expect(calendar).toContainText("2º dia");
  await expect(calendar).toContainText("7º dia");
  await expect(calendar).toContainText("14º dia");
  await page.reload();
  await expect(calendar.getByRole("listitem")).toHaveCount(3);

  await page.clock.setFixedTime(new Date(clock.getTime() + 3 * 86_400_000));
  await page.getByRole("button", { name: "Consultar revisões de hoje" }).click();
  await expect(page.getByRole("heading", { name: /Questão 1 de 1/ })).toBeVisible();
  await expect(page.getByText(/Enunciado da questão [3-6]\./)).toBeVisible();
  await expect(page.getByText("Enunciado da questão 1.")).toBeHidden();
  await expect(page.getByText("Enunciado da questão 2.")).toBeHidden();
});
