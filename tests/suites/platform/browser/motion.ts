import type { Locator, Page } from "@playwright/test";

export function settled(target: Locator) {
  return target.evaluate((element) =>
    Promise.allSettled(element.getAnimations().map((motion) => motion.finished)),
  );
}

export function finished(page: Page) {
  return page.evaluate(async () => {
    const frame = () => new Promise((done) => requestAnimationFrame(done));

    await frame();
    await frame();
    await Promise.allSettled(
      document
        .getAnimations()
        .filter(
          (motion) =>
            motion.playState === "running" &&
            motion.effect?.getComputedTiming().endTime !== Infinity,
        )
        .map((motion) => motion.finished),
    );
    await frame();
  });
}
