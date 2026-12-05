import { expect, test } from "../../inputs/browser";

import { lesson } from "../study";

test("a rolagem sobre a fração percorre a aula", async ({ page, isMobile }) => {
  await page.goto(lesson);
  const model = page.getByRole("figure", { name: "Frações equivalentes" });
  const terms = model.getByRole("term");
  await expect(terms).toHaveCount(2);

  for (const term of await terms.all()) {
    await expect(term).toHaveCSS("overflow-y", /^(visible|clip)$/);
  }

  if (!isMobile) {
    const fraction = terms.first();
    await fraction.evaluate((node) =>
      node.scrollIntoView({ block: "center", behavior: "instant" }),
    );
    await fraction.hover();
    const before = await page.evaluate(() => window.scrollY);
    await page.mouse.wheel(0, 240);
    await expect
      .poll(() => page.evaluate(() => window.scrollY))
      .toBeGreaterThan(before);
  }
});
