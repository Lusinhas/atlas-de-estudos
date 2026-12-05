import { expect, test } from "@playwright/test";

test("não substitui a anotação que outra aba editou depois da abertura", async ({
  context,
  page,
}) => {
  await page.goto("/caderno");
  await page.getByText("Escrever uma anotação").click();
  await page.getByLabel("Título", { exact: true }).fill("Registro de duas abas");
  await page
    .getByRole("textbox", { name: "Anotação", exact: true })
    .fill("Versão original.");
  await page.getByRole("button", { name: "Salvar anotação" }).click();
  await expect(page.getByText("Anotação salva.")).toBeVisible();
  await page.getByRole("button", { name: "Editar anotação" }).press("Enter");
  const form = page.locator("article form");
  await form
    .getByRole("textbox", { name: "Anotação", exact: true })
    .fill("Rascunho na primeira aba.");

  const second = await context.newPage();

  try {
    await second.goto("/caderno");
    await second.getByRole("button", { name: "Editar anotação" }).press("Enter");
    await second
      .locator("article form")
      .getByRole("textbox", { name: "Anotação", exact: true })
      .fill("Versão da segunda aba.");
    await second.getByRole("button", { name: "Salvar alterações" }).click();
    await expect(
      page.getByText("Versão da segunda aba.", { exact: true }),
    ).toBeVisible();
    await form.getByRole("button", { name: "Salvar alterações" }).click();
    await expect(
      form.getByRole("textbox", { name: "Anotação", exact: true }),
    ).toHaveValue("Rascunho na primeira aba.");
    await expect(page.getByRole("alert")).toContainText(
      "Outra aba já alterou o registro",
    );
    await expect(
      page.getByText("Versão da segunda aba.", { exact: true }),
    ).toBeVisible();
  } finally {
    await second.close();
  }
});
