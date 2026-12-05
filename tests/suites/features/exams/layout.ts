import type { Locator } from "@playwright/test";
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
