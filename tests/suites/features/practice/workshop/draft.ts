import { expect, type Page } from "@playwright/test";

export async function showDraft(page: Page) {
  const toggle = page.getByRole("group", { name: "Mostrar" });
  const draft = page.getByRole("textbox", { name: "Texto da redação" });

  if (!(await toggle.isVisible())) {
    return;
  }

  await expect(async () => {
    await toggle.getByRole("button", { name: "Rascunho" }).click();
    await expect(draft).toBeVisible({ timeout: 1000 });
  }).toPass();
}
