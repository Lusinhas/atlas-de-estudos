import { expect, type Locator, type Page } from "@playwright/test";
import { viewport } from "~/features/rendering/viewport";

export async function panelLayout(panel: Locator) {
  const { overflow } = await viewport(panel.page(), 0);
  const measurements = await panel.evaluate((region) => {
    const bounds = region.getBoundingClientRect();
    const links = [...region.querySelectorAll("a, label")];
    const title = region
      .closest(".pr-more")
      ?.querySelector("h3")
      ?.getBoundingClientRect();
    const first = links[0]?.getBoundingClientRect();

    return {
      titleAligned:
        !!title &&
        !!first &&
        Math.abs(title.left - first.left) < 1 &&
        first.top >= title.bottom &&
        first.top - title.bottom <= 20,
      width: bounds.width,
      viewport: window.innerWidth,
      usedWidth: links.reduce(
        (sum, link) => sum + link.getBoundingClientRect().width,
        0,
      ),
      height: bounds.height,
      rows: new Set(links.map((link) => link.getBoundingClientRect().top)).size,
      contained: links.every((link) => {
        const box = link.getBoundingClientRect();
        const range = document.createRange();
        range.selectNodeContents(link);
        const label = range.getBoundingClientRect();
        return (
          box.left >= bounds.left &&
          box.right <= bounds.right &&
          box.top >= bounds.top &&
          box.bottom <= bounds.bottom &&
          label.left >= box.left &&
          label.right <= box.right &&
          link.scrollWidth <= link.clientWidth + 1 &&
          box.height >= 44
        );
      }),
    };
  });

  return { ...measurements, overflow };
}

export async function compareBoardSnapshot(panel: Locator, name: string) {
  const page = panel.page();
  const reduced = await page.evaluate(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  try {
    await page.evaluate(() => document.fonts.ready);
    await panel.scrollIntoViewIfNeeded();
    await page.mouse.move(0, 0);
    await expect(panel).toHaveScreenshot(name, {
      maxDiffPixels: 0,
      threshold: 0,
      animations: "disabled",
      caret: "hide",
      scale: "css",
    });
  } finally {
    await page.emulateMedia({ reducedMotion: reduced ? "reduce" : "no-preference" });
  }
}

export async function openBoards(page: Page) {
  const panel = page.getByRole("group", {
    name: "Filtrar por instituição",
    exact: true,
  });

  if (await panel.isVisible()) {
    return panel;
  }

  await page
    .locator("form")
    .getByRole("button", { name: /^(Instituições|Filtros)/ })
    .filter({ visible: true })
    .click();
  await expect(panel).toBeVisible();

  return panel;
}
