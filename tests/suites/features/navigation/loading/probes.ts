import type { Locator, Page } from "@playwright/test";

export async function watchBar(page: Page) {
  const measured = Promise.withResolvers<string[]>();
  await page.exposeFunction("measureLoadingBar", measured.resolve);
  await page.getByRole("main").evaluate((element) => {
    const observer = new MutationObserver(() => {
      const style = getComputedStyle(element, "::before");
      const bar = element.getAnimations({ subtree: true }).find((animation) => {
        const effect = animation.effect;
        return effect instanceof KeyframeEffect && effect.pseudoElement === "::before";
      })?.effect;
      Reflect.get(
        window,
        "measureLoadingBar",
      )([
        element.getAttribute("aria-busy"),
        style.position,
        style.height,
        style.animationDuration,
        bar instanceof KeyframeEffect ? bar.getKeyframes().at(-1)?.transform : "",
      ]);
      observer.disconnect();
    });
    observer.observe(element, { attributes: true, attributeFilter: ["aria-busy"] });
  });

  return { values: measured.promise };
}

export async function watchMarker(page: Page, home: Locator) {
  const marker = Promise.withResolvers<number[]>();
  await page.exposeFunction("measureSectionMarker", marker.resolve);
  await home.evaluate((link) => {
    window.navigation.addEventListener(
      "navigate",
      () => {
        requestAnimationFrame(async () => {
          const element = link.querySelector(".tab-mark");
          if (!element) {
            return;
          }

          await Promise.allSettled(
            element.getAnimations().map((motion) => motion.finished),
          );
          const mark = getComputedStyle(element);
          const shift = mark.translate === "none" ? [] : mark.translate.split(" ");
          const [x = 0, y = 0] = shift.map(Number.parseFloat);
          const scale = mark.scale === "none" ? 1 : Number.parseFloat(mark.scale);
          const target = link
            .closest(".sections-rail")
            ?.querySelector('a[href="/aulas"]');
          const from = link.getBoundingClientRect();
          const to = target?.getBoundingClientRect() ?? from;
          Reflect.get(
            window,
            "measureSectionMarker",
          )([
            x - (to.left - from.left),
            y - (to.top - from.top),
            from.width * scale - to.width,
          ]);
        });
      },
      { once: true },
    );
  });

  return { values: marker.promise };
}
