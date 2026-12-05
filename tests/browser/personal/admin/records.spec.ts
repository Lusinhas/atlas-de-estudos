import { expect, test } from "@playwright/test";
import { editorialSession } from "./session";

test("cadastra uma aula com etapa, título e conteúdo", async ({ page }) => {
  await editorialSession(page);
  const content = "Comece pela definição de fração.";
  const lesson = {
    id: "aula-criada",
    moduleId: "modulo-1",
    title: "Frações",
    slug: "fracoes",
    content: [{ type: "paragraph", text: content }],
    revision: "r1",
  };
  await page.route("**/api/admin/modules?*", (route) =>
    route.fulfill({
      json: { items: [{ id: "modulo-1", title: "Números" }] },
    }),
  );
  await page.route("**/api/admin/lessons", async (route) => {
    expect(route.request().method()).toBe("POST");
    expect(route.request().postDataJSON()).toEqual({
      moduleId: "modulo-1",
      title: "Frações",
      slug: "fracoes",
      content,
    });
    expect(route.request().headers()["x-csrf-token"]).toBe("csrf-editor");
    await route.fulfill({ status: 201, json: lesson });
  });
  await page.route("**/api/admin/lessons/aula-criada", (route) =>
    route.fulfill({ json: lesson }),
  );

  await page.goto("/admin/aulas/novo");
  await page.getByLabel("Etapa vinculada").fill("modulo-1");
  await page.getByLabel("Identificador de URL").fill("fracoes");
  await page.getByLabel("Título", { exact: true }).fill("Frações");
  await page.getByRole("textbox", { name: "Conteúdo" }).fill(content);
  await page.getByRole("button", { name: "Criar registro" }).click();
  await expect(page).toHaveURL(/\/admin\/aulas\/aula-criada$/);
  await expect(page.getByRole("textbox", { name: "Conteúdo" })).toHaveValue(content);
});
