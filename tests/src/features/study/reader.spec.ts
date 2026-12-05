import { expect, test } from "@playwright/test";
import { routes } from "~/appearance/rendering/routes";

test("a conclusão da leitura e da verificação libera a aula rápida neste aparelho", async ({
  page,
}) => {
  await page.goto(routes.rapida);
  await expect(
    page.getByRole("heading", { name: "Liberar a Aula rápida" }),
  ).toBeVisible();
  const tabs = page.getByRole("navigation", { name: "Abas da aula" });
  await tabs.getByRole("link", { name: "Teoria" }).click();
  await page.getByRole("button", { name: "Marcar aula como concluída" }).click();
  await tabs.getByRole("link", { name: "Exercícios" }).click();
  await page.getByRole("button", { name: "Iniciar verificação" }).click();

  for (const [index, value] of [10, 20, 30].entries()) {
    const group = page.getByRole("group", { name: `Questão ${index + 1}` });
    await group.getByRole("radio", { name: new RegExp(`\\b${value}\\b`) }).check();
  }

  await page.getByRole("button", { name: "Corrigir respostas" }).click();
  await expect(page.getByText("Correta", { exact: true })).toHaveCount(3);
  await tabs.getByRole("link", { name: "Aula rápida" }).click();
  await page.reload();

  await expect(
    page.getByRole("heading", { name: "Aula rápida", exact: true }),
  ).toBeVisible();
});
