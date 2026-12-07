import { expect, test } from "@playwright/test";

const screens = ["/caderno", "/caderno/erros", "/caderno/revisao"];

test("os estados vazios do caderno separam título e texto pelo mesmo espaço", async ({
  page,
}) => {
  for (const path of screens) {
    await page.goto(path);

    const empty = page.locator(".nb-empty");
    await expect(empty).toBeVisible();

    const spacing = await empty.evaluate((panel) => {
      const title = panel.querySelector(":scope > h2, :scope > h3");
      const text = title?.nextElementSibling;
      const below = text?.getBoundingClientRect().top ?? 0;
      const above = title?.getBoundingClientRect().bottom ?? 0;

      return {
        gap: Math.round(below - above),
        grid: Math.round(Number.parseFloat(getComputedStyle(panel).rowGap)),
      };
    });

    expect(spacing.gap, path).toBe(spacing.grid);
  }
});
