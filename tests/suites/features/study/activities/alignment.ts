import { expect, type Locator, type Page } from "@playwright/test";

export async function expectAligned(page: Page, row: Locator, name: Locator) {
  const check = await row.locator(".st-check").boundingBox();
  const title = await name.boundingBox();

  if (!check || !title) {
    throw new Error("A linha precisa mostrar a conclusão e o título.");
  }

  expect(check.width).toBeGreaterThanOrEqual(44);
  expect(check.height).toBeGreaterThanOrEqual(44);
  expect(
    Math.abs(check.y + check.height / 2 - (title.y + title.height / 2)),
  ).toBeLessThan(12);
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
    .toBe(page.viewportSize()?.width);
}

export async function expectColumn(page: Page, title: Locator) {
  const stage = await page.locator("#training-stage").evaluate((heading) => {
    const text = [...heading.childNodes].find((node) => node.nodeType === 3);
    const range = document.createRange();

    range.selectNodeContents(text ?? heading);
    return range.getBoundingClientRect().left;
  });
  const box = await title.boundingBox();

  expect(Math.abs((box?.x ?? 0) - stage)).toBeLessThanOrEqual(1);
  await expect(title).toHaveCSS("font-weight", "500");
}

export async function expectApart(check: Locator, link: Locator) {
  const [box, row] = await Promise.all([check.boundingBox(), link.boundingBox()]);

  if (!box || !row) {
    throw new Error("A linha precisa mostrar a conclusão e o link.");
  }

  expect(box.x + box.width).toBeLessThanOrEqual(row.x + 1);
}

export async function settle(page: Page) {
  await page.evaluate(async () => {
    const moving = document
      .getAnimations()
      .filter(
        (animation) => animation.effect?.getComputedTiming().endTime !== Infinity,
      );

    await Promise.allSettled(moving.map((animation) => animation.finished));
  });
}
