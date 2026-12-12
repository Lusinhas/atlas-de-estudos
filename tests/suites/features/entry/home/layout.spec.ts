import { expect, type Locator } from "@playwright/test";
import { test } from "~/platform/hosting/site";

test.use({ accessRequired: true });

test("a apresentação e as listas públicas usam as mesmas margens", async ({
  page,
  site,
  hasTouch,
}) => {
  await page.goto(site.origin);
  await page.evaluate(() => document.fonts.ready);
  const widths = hasTouch ? [320, 390, 860] : [861, 1024, 1360];
  const faq = page.getByRole("region", { name: "Sobre o Atlas" });

  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 });
    const cover = await bounds(page.locator(".welcome"));
    const copy = await bounds(page.locator(".welcome-copy"));
    const books = await bounds(page.locator(".welcome-stage"));
    const paths = await bounds(page.locator(".paths-list"));
    const questions = await bounds(faq.locator(".faq-list"));
    const title = await bounds(faq.getByRole("heading"));

    for (const list of [paths, questions]) {
      expect(list.left).toBe(cover.left);
      expect(list.right).toBe(cover.right);
    }
    expect(title.bottom).toBeLessThan(questions.top);
    if (width <= 860) {
      expect(books.top).toBe(copy.bottom);
      expect(books.left).toBe(copy.left);
    } else {
      expect(books.left).toBe(copy.right);
      expect(books.top).toBe(copy.top);
    }
  }

  const before = await bounds(faq.getByRole("heading"));
  await faq.locator("summary").first().click();
  await expect(faq.locator("details[open] .faq-answer")).toBeVisible();
  const after = await bounds(faq.getByRole("heading"));
  expect(after.height).toBe(before.height);
});

function bounds(locator: Locator) {
  return locator.evaluate((element) => element.getBoundingClientRect().toJSON());
}
