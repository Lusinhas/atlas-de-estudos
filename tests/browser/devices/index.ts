import { expect, type Page } from "@playwright/test";

export async function connectFirst(page: Page) {
  await page.goto("/sincronizar");
  const create = page
    .locator("form")
    .filter({ hasText: "Este é meu primeiro aparelho" });

  await create.getByLabel("Nome deste aparelho").fill("Leitura");
  await create.getByRole("button", { name: "Criar cofre de sincronização" }).click();
  const output = page.locator('output[aria-label="Frase de sincronização"]');
  await expect(output).toHaveCount(0);
  await page.getByRole("button", { name: "Mostrar frase de sincronização" }).click();
  await expect(output).toBeVisible();
  const phrase = (await output.textContent())?.trim() ?? "";
  await page.getByRole("button", { name: "Ocultar frase" }).click();
  await expect(output).toHaveCount(0);

  return phrase;
}

export async function connectSecond(page: Page, phrase: string) {
  await page.goto("/sincronizar");
  const join = page.locator("form").filter({ hasText: "Já tenho uma frase" });

  await join.getByLabel("Nome deste aparelho").fill("Revisão");
  await join.getByLabel("Frase de sincronização").fill(phrase);
  await join.getByRole("button", { name: "Conectar com a frase" }).click();
  await expect(page.getByRole("heading", { name: "Caderno conectado" })).toBeVisible();
}

export async function synchronize(page: Page) {
  const button = page.getByRole("button", { name: "Sincronizar agora" });
  await button.click();
  await expect(page.getByText("Caderno sincronizado.", { exact: true })).toBeVisible();
}
