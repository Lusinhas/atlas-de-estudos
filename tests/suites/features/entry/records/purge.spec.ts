import { expect } from "@playwright/test";
import { enterTeam } from "~/platform/accounts";
import { test } from "~/platform/hosting/site";

test.use({ trace: "off", video: "off", screenshot: "off" });

test("excluir todas as aulas pede o nome da coleção e mantém as etapas", async ({
  page,
  site,
}) => {
  await enterTeam(page, site);
  await page.goto(`${site.origin}/admin/aulas`);

  const purge = page.getByRole("button", { name: "Excluir todas as aulas" });
  const dialog = page.getByRole("dialog", { name: "Excluir todas as aulas?" });
  const field = dialog.getByRole("textbox", { name: "Digite aulas para confirmar" });
  const accept = dialog.getByRole("button", { name: "Excluir todas as aulas" });
  await purge.click();
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText(/Isso exclui \d+ aulas? do acervo\./);
  await expect(field).toBeFocused();
  await expect(accept).toHaveAttribute("aria-disabled", "true");

  await field.fill("aula");
  await field.press("Enter");
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(purge).toBeFocused();

  await purge.click();
  await expect(field).toHaveValue("");
  await field.fill("AULAS");
  await expect(accept).not.toHaveAttribute("aria-disabled");
  const deleted = page.waitForResponse(
    (response) => response.request().method() === "DELETE",
  );
  await accept.click();
  const response = await deleted;
  expect(response.ok()).toBe(true);
  expect(new URL(response.url()).search).toBe("?confirm=lessons");
  await expect(page.getByText("Nenhum registro encontrado")).toBeVisible();
  const db = await site.host.getD1Database("DB", "atlas-backend");
  const rows = (table: string) =>
    db.prepare(`SELECT count(*) AS total FROM ${table}`).first<number>("total");
  expect(await rows("lessons")).toBe(0);
  expect(await rows("modules")).toBeGreaterThan(0);
  await expect(purge).toBeHidden();

  await page.goto(`${site.origin}/admin/etapas`);
  await expect(
    page.getByRole("button", { name: "Excluir todas as etapas" }),
  ).toBeVisible();
  await expect(page.getByRole("table").getByRole("rowheader").first()).toBeVisible();
});

test("a busca esconde a exclusão em massa", async ({ page, site }) => {
  await enterTeam(page, site);
  await page.goto(`${site.origin}/admin/aulas?busca=fra`);

  await expect(page.getByRole("heading", { name: "Aulas", level: 1 })).toBeVisible();
  await expect(page.getByRole("button", { name: /^Excluir todas/ })).toHaveCount(0);
});
