import { expect, type Locator, test } from "@playwright/test";
import { PNG } from "pngjs";
import { viewport } from "~/appearance/visual/capture/viewport";

export async function panelLayout(panel: Locator) {
  const { overflow } = await viewport(panel.page(), { top: 0 });
  const measurements = await panel.evaluate((region) => {
    const bounds = region.getBoundingClientRect();
    const links = [...region.querySelectorAll("a, label")];
    const title = region.querySelector("legend")?.getBoundingClientRect();
    const first = links[0]?.getBoundingClientRect();

    return {
      titleAligned:
        !!title &&
        !!first &&
        Math.abs(title.left - first.left) < 1 &&
        first.top >= title.bottom &&
        first.top - title.bottom <= 10,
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
  let bytes: Buffer;
  try {
    await page.evaluate(() => document.fonts.ready);
    await panel.scrollIntoViewIfNeeded();
    await page.mouse.move(0, 0);
    bytes = await panel.screenshot({
      animations: "disabled",
      caret: "hide",
      scale: "css",
    });
  } finally {
    await page.emulateMedia({ reducedMotion: reduced ? "reduce" : "no-preference" });
  }

  expect(bytes).toMatchSnapshot(name, { maxDiffPixels: 0, threshold: 0 });

  const expected = PNG.sync.read(
    Buffer.from(await Bun.file(test.info().snapshotPath(name)).arrayBuffer()),
  );
  const rendered = PNG.sync.read(bytes);
  expect([rendered.width, rendered.height]).toEqual([expected.width, expected.height]);
  expect(rendered.data.equals(expected.data), name).toBe(true);
}
