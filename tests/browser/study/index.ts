import { expect, type Page } from "@playwright/test";

export const lesson = "/aulas/territorio/escala";

export async function saveNote(page: Page, note: string) {
  await page.getByText("Minhas anotações", { exact: true }).click();
  await page.getByLabel("Anotação sobre a aula").fill(note);
  await page.getByRole("button", { name: "Salvar anotação" }).click();
  await expect(page.getByText("Alterações salvas no caderno.")).toBeVisible();
}

export async function notebook(page: Page) {
  const banner = page.getByRole("banner");

  await banner.getByRole("link", { name: "Meu caderno" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Meu caderno");
}
