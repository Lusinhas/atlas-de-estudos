import { expect, type Page } from "@playwright/test";

export async function expectSlide(
  page: Page,
  surface: "reader" | "route",
  direction: "forward" | "back",
) {
  const root = page.locator("html");

  await expect(root).toHaveAttribute("data-slide", surface);
  await expect(root).toHaveAttribute("data-turn", direction);
}
