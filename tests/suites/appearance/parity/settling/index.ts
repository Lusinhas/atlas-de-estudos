import type { Page } from "@playwright/test";
import { signature } from "./signature";

const timeout = 10000;

export async function stableSurface<T>(page: Page, discover: () => Promise<T>) {
  await page.waitForLoadState("networkidle", { timeout });
  const deadline = performance.now() + timeout;

  do {
    await page.waitForFunction(
      () =>
        document.fonts.status === "loaded" &&
        !document
          .getAnimations()
          .some(
            (animation) =>
              (animation.pending || animation.playState === "running") &&
              Number.isFinite(Number(animation.effect?.getComputedTiming().endTime)),
          ),
      undefined,
      { timeout: Math.max(1, deadline - performance.now()) },
    );
    const before = await page.evaluate(signature);
    let controls: T;
    try {
      controls = await discover();
    } catch (error) {
      if (before === (await page.evaluate(signature))) {
        throw error;
      }
      continue;
    }

    if (before === (await page.evaluate(signature))) {
      return { content: before, controls };
    }
  } while (performance.now() < deadline);

  throw new Error(
    "A interface mudou durante a descoberta e não chegou a um estado estável.",
  );
}
