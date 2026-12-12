import { expect } from "@playwright/test";
import {
  enter,
  open,
  radio,
  recordId,
  removal,
  tile,
} from "~/features/disciplines/support/editor";
import { test } from "~/platform/hosting/site";

test("o identificador inválido aparece junto ao campo sem perder o ícone escolhido", async ({
  page,
  site,
}) => {
  const message =
    "Use no identificador letras sem acento, números, hífens ou sublinhados.";

  await enter(page, site);
  await open(page, site, "/admin/disciplinas/novo");
  await page.getByLabel("Nome da disciplina").fill("Química");
  const slug = page.getByLabel("Identificador na URL");
  await slug.fill("Química Geral");
  await page.getByLabel("Categoria").selectOption("matematica");
  await tile(page, "Globo").click();
  const refused = page.waitForResponse(
    (response) =>
      new URL(response.url()).pathname === "/api/admin/courses" &&
      response.request().method() === "POST",
  );
  await page.getByRole("button", { name: "Criar registro" }).click();
  expect((await refused).status()).toBe(400);

  const field = page.locator(".field").filter({ has: slug });
  await expect(field.locator(".field-problem")).toHaveText(message);
  await expect(slug).toBeFocused();
  await expect(slug).toHaveAttribute("aria-invalid", "true");
  await expect(slug).toHaveAccessibleDescription(new RegExp(message));
  await expect(radio(page, "Globo")).toBeChecked();
  await expect(page).toHaveURL(/\/admin\/disciplinas\/novo$/);

  await slug.fill("quimica-geral");
  await page.getByRole("button", { name: "Criar registro" }).click();
  await recordId(page, "disciplinas");
  await expect(radio(page, "Globo")).toBeChecked();
  await expect(page.locator(".field-problem")).toHaveCount(0);
});

test("a exclusão de uma categoria com disciplinas é recusada junto da ação", async ({
  page,
  site,
}) => {
  const message = "Mova as disciplinas e os assuntos antes de excluir a categoria.";

  await enter(page, site);
  await open(page, site, "/admin/categorias/matematica");
  const remove = removal(page);
  const dialog = page.getByRole("dialog", { name: "Excluir este registro?" });
  await remove.click();
  await expect(dialog).toBeVisible();
  const refused = page.waitForResponse(
    (response) => response.request().method() === "DELETE",
  );
  await dialog.getByRole("button", { name: "Excluir registro" }).click();
  const refusal = await refused;
  expect(refusal.status()).toBe(409);
  expect(new URL(refusal.url()).searchParams.get("revision")).toMatch(/.+/);

  await expect(page.locator(".editor-record-actions .field-problem")).toHaveText(
    message,
  );
  await expect(remove).toHaveAccessibleDescription(message);
  await expect(page).toHaveURL(/\/admin\/categorias\/matematica$/);

  await open(page, site, "/admin/categorias");
  const records = page.getByRole("table", { name: "Registros editoriais" });
  await expect(
    records.getByRole("link", { name: "Matemática", exact: true }),
  ).toBeVisible();
});
