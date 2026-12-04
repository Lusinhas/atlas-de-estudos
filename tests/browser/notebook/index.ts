import { expect, type Page } from "@playwright/test";
import { lesson, notebook, saveNote } from "../study";

export async function record(page: Page) {
  await page.goto(lesson);
  await saveNote(page, "Nota para conferir a confirmação do Atlas.");
  await notebook(page);
  const remove = page.getByRole("button", { name: "Remover registro" }).first();
  const dialog = page.getByRole("alertdialog");

  return { remove, dialog };
}

export async function expectCancel(page: Page) {
  const { remove, dialog } = await record(page);
  await remove.click();
  await expect(dialog.getByRole("button", { name: "Cancelar" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(remove).toBeFocused();

  return { remove, dialog };
}
