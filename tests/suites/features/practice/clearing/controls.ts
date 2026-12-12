import type { Locator, Page } from "@playwright/test";

export const catalogs = [
  "/aulas",
  "/questoes",
  "/provas",
  "/redacoes",
  "/redacoes/modelos",
  "/redacoes/repertorios",
];

export function holder(clear: Locator) {
  return clear.locator("xpath=ancestor-or-self::*[@data-clear][1]");
}

export function visibleClear(page: Page) {
  return page
    .locator("form[data-filters]")
    .getByRole("link", { name: "Limpar filtros" })
    .filter({ visible: true });
}

export async function sharedBar(page: Page) {
  const form = page.locator("form[data-filters]");

  return (await form.getAttribute("data-filter-bar")) !== null;
}
