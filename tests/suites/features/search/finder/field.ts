import { expect, type Locator, type Page } from "@playwright/test";

export async function keepsValue(field: Locator) {
  const value = await field.inputValue();
  const spot = await field.evaluate((input) => {
    const box = input.getBoundingClientRect();
    const style = getComputedStyle(input);
    const edge =
      Number.parseFloat(style.paddingRight) + Number.parseFloat(style.borderRightWidth);

    return { x: box.width - edge - 8, y: box.height / 2 };
  });

  await field.click({ position: spot });
  await expect(field).toHaveValue(value);
}

export async function finder(page: Page) {
  const header = page.getByRole("banner");
  const search = header.getByRole("combobox", { name: "Buscar em todo o Atlas" });
  const opener = header.getByRole("button", { name: "Buscar no Atlas" });

  await opener.or(search).first().waitFor();
  await page
    .locator("#busca-global")
    .evaluate((sheet) =>
      Promise.allSettled(sheet.getAnimations().map((motion) => motion.finished)),
    );

  if (!(await search.isVisible())) {
    await opener.click();
  }

  await expect(search).toBeVisible();

  return search;
}
