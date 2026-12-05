import type { Locator } from "@playwright/test";
import { viewport } from "~/appearance/visual/capture/viewport";

export async function panelLayout(panel: Locator) {
  const { overflow } = await viewport(panel.page(), { top: 0 });
  const measurements = await panel.evaluate((region) => {
    const bounds = region.getBoundingClientRect();
    const links = [...region.querySelectorAll("nav a")];

    return {
      width: bounds.width,
      viewport: window.innerWidth,
      height: bounds.height,
      rows: new Set(links.map((link) => link.getBoundingClientRect().top)).size,
      contained: links.every((link) => {
        const box = link.getBoundingClientRect();
        const label = link.querySelector("span");
        return (
          box.left >= bounds.left &&
          box.right <= bounds.right &&
          box.top >= bounds.top &&
          box.bottom <= bounds.bottom &&
          label &&
          label.scrollWidth <= label.clientWidth + 1 &&
          label.scrollHeight <= label.clientHeight + 1 &&
          link.scrollWidth <= link.clientWidth + 1 &&
          box.height >= 44
        );
      }),
    };
  });

  return { ...measurements, overflow };
}
