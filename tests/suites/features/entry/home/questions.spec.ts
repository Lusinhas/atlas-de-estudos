import { expect, test } from "@playwright/test";

test("os links das perguntas frequentes não quebram no meio do nome", async ({
  page,
}) => {
  await page.goto("/");
  const credits = page.locator(".faq-item").filter({ hasText: "Quem criou" });
  await credits.locator("summary").click();
  const links = credits.locator(".faq-answer p a");

  await expect(links).toHaveCount(4);
  for (const width of [320, 390, 1024]) {
    await page.setViewportSize({ width, height: 900 });
    const lines = await links.evaluateAll((items) =>
      items.map((link) => link.getClientRects().length),
    );
    expect(lines, `${width}px`).toEqual([1, 1, 1, 1]);
  }
});
