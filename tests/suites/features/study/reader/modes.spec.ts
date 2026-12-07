import { expect, type Locator, test } from "@playwright/test";
import { routes } from "~/features/rendering/routes";

test("as abas se realinham ao trocar o modo e reduzir a largura", async ({ page }) => {
  await page.goto(routes.exemplos);
  const tabs = page.getByRole("navigation", { name: "Abas da aula" });

  for (const width of [1440, 900, 780, 700, 680, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await page.evaluate(() => document.fonts.ready);
    await tabs.getByRole("link", { name: "Teoria", exact: true }).click();
    const examples = tabs.getByRole("link", {
      name: "Exemplos resolvidos",
      exact: true,
    });
    if (width === 700 || width === 680) {
      expect(await widthAtModeTransition(examples)).toBe(width);
    } else {
      await examples.click();
    }
    await expect
      .poll(() =>
        tabs.evaluate((nav) => {
          const modes = nav.querySelector(".st-modes");
          const active = nav.querySelector("[data-mode=exemplos][aria-current=page]");

          const marker = modes?.querySelector(".st-mode-paint");

          if (!modes || !active || !marker) {
            return false;
          }

          const rail = modes.getBoundingClientRect();
          const tab = active.getBoundingClientRect();
          const clip = getComputedStyle(marker).clipPath;
          const inset = clip.match(/^inset\(([^)]*?) round /)?.[1];

          if (!inset) {
            return false;
          }

          const [top, right = top, bottom = top, left = right] = inset
            .split(" ")
            .map(Number.parseFloat);

          return (
            nav.scrollWidth <= nav.clientWidth + 1 &&
            modes.scrollWidth <= modes.clientWidth + 1 &&
            Math.abs(rail.left + left - tab.left) < 0.5 &&
            Math.abs(rail.top + top - tab.top) < 0.5 &&
            Math.abs(rail.right - right - tab.right) < 0.5 &&
            Math.abs(rail.bottom - bottom - tab.bottom) < 0.5
          );
        }),
      )
      .toBe(true);
  }
});

async function widthAtModeTransition(tab: Locator) {
  return tab.evaluate(async (link: HTMLAnchorElement) => {
    link.click();
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

    const surface = document.querySelector(".st-pages");
    const arrival = surface?.getAnimations().find((animation) => animation.id === "");
    if (!arrival) {
      throw new Error("A apresentação precisa animar a mudança de aba.");
    }

    arrival.pause();
    arrival.currentTime = 0;
    const width = document.documentElement.scrollWidth;
    arrival.play();

    return width;
  });
}
