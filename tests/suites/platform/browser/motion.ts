import type { Locator } from "@playwright/test";

export function settled(target: Locator) {
  return target.evaluate((element) =>
    Promise.allSettled(element.getAnimations().map((motion) => motion.finished)),
  );
}
