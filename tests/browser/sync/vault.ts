import { expect, type Page } from "@playwright/test";

export async function createVault(page: Page) {
  await page.goto("/sincronizar");
  await page.getByRole("button", { name: "Criar cofre de sincronização" }).click();
  await expect(page.getByRole("heading", { name: "Caderno conectado" })).toBeVisible();
}

export async function connect(page: Page, phrase: string) {
  await page.goto("/sincronizar");
  await page.getByLabel("Frase de sincronização").fill(phrase);
  await page.getByRole("button", { name: "Conectar com a frase" }).click();
  await expect(page.getByRole("heading", { name: "Caderno conectado" })).toBeVisible();
}

export async function synchronize(page: Page) {
  await page.getByRole("button", { name: "Sincronizar agora" }).click();
  await expect(page.getByText("Caderno sincronizado.", { exact: true })).toBeVisible();
}
