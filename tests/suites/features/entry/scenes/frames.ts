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
