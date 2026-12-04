import type { Page } from "@playwright/test";

export async function openSearch(page: Page) {
  await page.goto("/");
  const field = page.getByRole("combobox", { name: "Buscar em todo o Atlas" });
  const sections = page.getByRole("navigation", { name: "Seções de estudo" });
  const initialPosition = await sections.boundingBox();

  await field.click();

  return { field, sections, initialPosition, options: page.getByRole("listbox") };
}
