import { expect, test } from "@playwright/test";

import { questionId } from "../study/fixture";

test("classifica um erro real, muda o motivo e encontra outra questão", async ({
  page,
}) => {
  await page.goto(`/questoes/${questionId(1)}`);
  await page.getByRole("radio", { name: /Primeira alternativa/ }).check();
  await page.getByRole("button", { name: "Registrar resposta" }).click();
  await expect(page.getByText("Resposta incorreta", { exact: true })).toBeVisible();
  await page.getByLabel("Por que você errou?").selectOption("conceito");
  await page.getByRole("button", { name: "Salvar motivo" }).click();
  await expect(
    page.getByRole("status").filter({ hasText: "Motivo salvo." }),
  ).toBeVisible();

  await page.goto("/caderno/erros");
  await expect(page.getByLabel("Por que você errou?")).toHaveValue("conceito");
  await page.getByLabel("Por que você errou?").selectOption("calculo");
  await page.getByRole("button", { name: "Salvar motivo" }).click();
  await expect(
    page.getByRole("status").filter({ hasText: "Motivo salvo." }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Buscar outra questão do assunto" }).click();
  const related = page.getByRole("link", { name: "Resolver questão do mesmo assunto" });
  await expect(related).toHaveAttribute("href", /^\/questoes\/87000000-/);
  await expect(related).not.toHaveAttribute("href", `/questoes/${questionId(1)}`);

  await page.reload();
  await expect(page.getByLabel("Por que você errou?")).toHaveValue("calculo");
  await page.getByRole("button", { name: "Remover classificação" }).click();
  await expect(page.getByLabel("Por que você errou?")).toHaveCount(0);
  await page.reload();
  await expect(page.getByLabel("Por que você errou?")).toHaveCount(0);
});
