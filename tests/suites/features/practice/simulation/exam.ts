import { expect, type Page } from "@playwright/test";

export async function openCard(page: Page) {
  const opener = page.getByRole("button", { name: /^Questões/ });

  if (await opener.isVisible()) {
    await opener.click();
    await expect(
      page.getByRole("navigation", { name: "Cartão-resposta" }),
    ).toBeVisible();
  }
}

export async function deliver(page: Page, summary: string) {
  await page.getByRole("button", { name: "Entregar simulado" }).click();
  const dialog = page.getByRole("dialog", { name: "Entregar o simulado?" });

  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText(summary);
  await dialog.getByRole("button", { name: "Entregar e corrigir" }).click();
}
