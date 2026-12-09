import { expect, type Page } from "@playwright/test";
import type { Site } from "./site";

export async function write(page: Page, text: string) {
  await page.getByRole("button", { name: "Nova anotação" }).click();
  await page.getByRole("textbox", { name: "Título", exact: true }).fill("Aba antiga");
  await page.getByRole("textbox", { name: "Anotação", exact: true }).fill(text);
  await page.getByRole("button", { name: "Salvar anotação" }).click();
  await expect(page.getByRole("article").filter({ hasText: text })).toBeVisible();
}

export async function records(site: Site, owner: string) {
  const db = await site.host.getD1Database("DB", "atlas-backend");
  const row = await db
    .prepare("SELECT COUNT(*) AS total FROM student_notebook WHERE student_id = ?")
    .bind(owner)
    .first<{ total: number }>();

  return row?.total ?? 0;
}
