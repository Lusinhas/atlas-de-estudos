import { expect, test } from "@playwright/test";

import { editorialSession } from "./session";

test("cadastra uma aula com módulo, título e conteúdo", async ({ page }, testInfo) => {
  await editorialSession(page);
  const slug = `fracoes-editor-${testInfo.project.name}`;
  const title = `Frações em aula ${testInfo.project.name}`;
  const content = "Comece pela definição de fração.";

  await page.goto("/admin/aulas?id=novo");
  await page
    .getByLabel("Identificador do módulo")
    .fill("83000000-0000-4000-8000-000000000001");
  await page.getByLabel("Identificador na URL").fill(slug);
  await page.getByLabel("Título", { exact: true }).fill(title);
  await page.getByRole("textbox", { name: "Conteúdo" }).fill(content);

  const created = page.waitForResponse(
    (response) =>
      new URL(response.url()).pathname === "/api/admin/lessons" &&
      response.request().method() === "POST",
  );
  await page.getByRole("button", { name: "Salvar registro" }).click();
  const response = await created;
  expect(response.status()).toBe(201);
  const { id } = await response.json();
  await page.goto(`/admin/aulas?id=${id}`);
  await expect(page.getByRole("textbox", { name: "Conteúdo" })).toHaveValue(content);
});
