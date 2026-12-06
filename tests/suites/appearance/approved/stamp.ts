import type { Locator, Page } from "@playwright/test";
import type { Box } from "~/appearance/raster/measure";

export async function legacyStamp(reference: Page, candidate: Page) {
  if ([reference, candidate].some((page) => new URL(page.url()).pathname !== "/")) {
    return;
  }

  const stamp = reference.locator("main .journalStamp:has(svg)");
  const current = candidate.locator("main .note-intro .note-icon:has(svg)");
  const [before, after] = await Promise.all([measure(stamp), measure(current)]);
  if (
    !before ||
    !after ||
    after.transform !== "none" ||
    before.transform !== "matrix(0.994522, -0.104528, 0.104528, 0.994522, 0, 0)"
  ) {
    return;
  }

  if ([before, after].some((view) => view.width !== 52 || view.height !== 48)) {
    return;
  }

  return { stamp, area: before.area };
}

async function measure(node: Locator) {
  if ((await node.count()) !== 1 || !(await node.isVisible())) {
    return;
  }

  return node.evaluate((el: HTMLElement) => {
    const css = getComputedStyle(el);
    const rect = el.getBoundingClientRect();
    const area: Box = {
      x: Math.floor(rect.left + scrollX),
      y: Math.floor(rect.top + scrollY),
      width: Math.ceil(rect.right + scrollX) - Math.floor(rect.left + scrollX),
      height: Math.ceil(rect.bottom + scrollY) - Math.floor(rect.top + scrollY),
    };
    return {
      transform: css.transform,
      width: el.offsetWidth,
      height: el.offsetHeight,
      area,
    };
  });
}
