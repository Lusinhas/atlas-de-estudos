import type { Locator, Page } from "@playwright/test";

export async function openAccount(page: Page) {
  const menu = page.locator("#menu-conta");

  if (await menu.evaluate((node) => node.matches(":popover-open"))) {
    return menu;
  }

  if ((page.viewportSize()?.width ?? 1440) < 1024) {
    await page.getByRole("button", { name: "Abrir menu", exact: true }).click();
  }

  await page.locator(".side-user").click();

  return menu;
}

export function hide(menu: Locator) {
  return menu.evaluate((node: HTMLElement) => {
    node.hidePopover();

    return {
      shown: getComputedStyle(node).display !== "none",
      animated: node.getAnimations().some((item) => item.playState === "running"),
    };
  });
}

export function unfold(panel: Locator) {
  return panel.evaluate((node: HTMLDetailsElement) => {
    node.open = true;

    return {
      open: node.open,
      animated: node
        .getAnimations({ subtree: true })
        .some((item) => item.playState === "running"),
    };
  });
}

export function settled(target: Locator) {
  return target.evaluate((node) =>
    Promise.all(
      node.getAnimations({ subtree: true }).map((item) => item.finished),
    ).catch(() => undefined),
  );
}
