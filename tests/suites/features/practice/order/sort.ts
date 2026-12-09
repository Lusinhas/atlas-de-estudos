import { expect, type Page } from "@playwright/test";
import { onPhone } from "~/features/exams/boards/layout";

export async function chooseOrder(page: Page, label: string) {
  if (onPhone(page)) {
    const sheet = await openSheet(page);
    const order = sheet.getByRole("group", { name: "Ordenar" });

    await order.getByRole("radio", { name: label }).check();
    await sheet.getByRole("button", { name: "Aplicar" }).click();
    return;
  }

  const bar = filterBar(page);
  await bar.getByRole("button", { name: /^Ordenar:/ }).click();
  await bar
    .getByRole("list", { name: "Ordenar" })
    .getByRole("link", { name: label })
    .click();
}

export async function option(page: Page, facet: string, name: RegExp) {
  if (onPhone(page)) {
    const sheet = await openSheet(page);
    const group = sheet.getByRole("group", { name: facet });

    return group.getByRole("checkbox", { name });
  }

  const bar = filterBar(page);
  await bar.getByRole("button", { name: new RegExp(`^${facet}`) }).click();

  return bar.getByRole("list", { name: facet }).getByRole("link", { name });
}

export async function openSheet(page: Page) {
  const sheet = page.getByRole("dialog", { name: "Filtros" });

  if (!(await sheet.isVisible())) {
    await filterBar(page)
      .getByRole("button", { name: /^Filtros/ })
      .click();
  }

  await expect(sheet).toBeVisible();

  return sheet;
}

export function filterBar(page: Page) {
  return page.locator("form[data-filter-bar]");
}
