import type { Page } from "@playwright/test";

export async function entry(page: Page) {
  const wide = (page.viewportSize()?.width ?? 1440) >= 1024;

  if (wide) {
    return page.getByRole("banner").getByRole("link", { name: "Entrar" });
  }

  const drawer = page.locator("#secoes");

  if (!(await drawer.evaluate((node) => node.matches(":popover-open")))) {
    await page.getByRole("button", { name: "Menu", exact: true }).click();
  }

  return page
    .getByRole("navigation", { name: "Seu caderno e conta" })
    .getByRole("link", { name: "Entrar" });
}
