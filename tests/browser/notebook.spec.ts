import { expect, test } from "@playwright/test";

test("o caderno conserva uma anotação após fechar a página", async ({
  page,
  context,
  baseURL,
}) => {
  await page.goto("/caderno");
  await page.getByText("Escrever uma anotação").click();
  await page.getByRole("textbox", { name: "Título" }).fill("Revisão do mapa");
  await page.getByRole("textbox", { name: "Anotação" }).fill("Conferir a escala.");
  await page.getByRole("button", { name: "Salvar anotação" }).click();
  await expect(page.getByText("Anotação salva.")).toBeVisible();
  await page.close();

  const reopened = await context.newPage();
  await reopened.goto(new URL("/caderno", baseURL).href);
  await expect(reopened.getByText("Revisão do mapa", { exact: true })).toBeVisible();
  await expect(reopened.getByText("Conferir a escala.", { exact: true })).toBeVisible();
});
