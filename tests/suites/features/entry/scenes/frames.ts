import { expect, type Locator } from "@playwright/test";

export const hero = ".welcome-stage canvas";

export async function interrupt(canvas: Locator, fallback: Locator) {
  const context = await canvas.evaluateHandle((node: HTMLCanvasElement) =>
    node.getContext("webgl")?.getExtension("WEBGL_lose_context"),
  );

  await context.evaluate((extension) => extension?.loseContext());
  await expect(fallback).toBeVisible();
  await expect(canvas).not.toHaveAttribute("data-moving");
  await context.evaluate((extension) => extension?.restoreContext());
  await context.dispose();
}

export function recordScenes(selector: string) {
  const scenes = { finished: 0, ready: 0 };
  const keep = () => sessionStorage.setItem("test:scenes", JSON.stringify(scenes));

  window.addEventListener("pagereveal", ({ viewTransition }) => {
    void viewTransition?.finished.then(() => {
      scenes.finished = performance.now();
      keep();
    });
  });
  new MutationObserver((_, observer) => {
    if (document.querySelector(selector)) {
      observer.disconnect();
      scenes.ready = performance.now();
      keep();
    }
  }).observe(document, {
    subtree: true,
    attributes: true,
    attributeFilter: ["data-ready"],
  });
}
