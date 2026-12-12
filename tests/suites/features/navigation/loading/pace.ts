import type { Page } from "@playwright/test";

export async function section(page: Page, name: string) {
  const drawer = page.locator("#secoes");
  const open = await drawer.evaluate((node) => node.matches(":popover-open"));

  if ((page.viewportSize()?.width ?? 1440) < 1024 && !open) {
    await page.getByRole("button", { name: "Abrir menu", exact: true }).click();
  }

  return page
    .getByRole("navigation", { name: "Seções de estudo" })
    .getByRole("link", { name, exact: true });
}
