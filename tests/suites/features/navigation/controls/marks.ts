import type { Locator, Page } from "@playwright/test";

export async function shortcut(page: Page, name: string) {
  const bar = page
    .getByRole("banner")
    .getByRole("navigation", { name: "Atalhos pessoais" })
    .getByRole("link", { name });

  if (await bar.count()) {
    return bar;
  }

  const drawer = page.locator("#secoes");
  if (!(await drawer.evaluate((node) => node.matches(":popover-open")))) {
    await page.getByRole("button", { name: "Abrir menu", exact: true }).click();
  }

  return page
    .getByRole("navigation", { name: "Seu caderno" })
    .getByRole("link", { name });
}

export function mark(link: Locator) {
  return link.evaluate((node) => {
    const surface = node.querySelector(".tab-mark") ?? node;

    return [getComputedStyle(surface).backgroundColor, getComputedStyle(node).color];
  });
}
