import { expect, test } from "@playwright/test";

test("o simulado guarda as escolhas e classifica o erro após a correção", async ({
  page,
}) => {
  await page.goto("/simulados");
  await page
    .getByRole("combobox", { name: "Banca", exact: true })
    .selectOption("escola-simulado");
  await page.getByLabel("Número de questões").fill("2");
  await page.getByRole("button", { name: "Iniciar simulado" }).click();
  await expect(page.getByText(/Caderno incompleto/)).toBeVisible();
  await expect(page.getByRole("timer")).toBeVisible();
  await expect(page.getByText(/Resposta correta:/)).toHaveCount(0);

  const wrong = page.getByRole("radio").nth(1);
  await wrong.check();
  await page.reload();
  await expect(wrong).toBeChecked();
  await page.getByRole("button", { name: "Corrigir simulado" }).click();
  await expect(
    page.getByRole("heading", { name: "Resultado do simulado" }),
  ).toBeVisible();
  await expect(page.getByText("Resposta correta: A")).toBeVisible();

  await page.getByLabel("Por que você errou?").selectOption("calculo");
  await page.getByRole("button", { name: "Salvar motivo" }).click();
  await expect(
    page.getByRole("button", { name: "Remover classificação" }),
  ).toBeVisible();
  await page.goto("/caderno/erros");
  await expect(page.getByText("Cálculo", { exact: false }).first()).toBeVisible();
});
