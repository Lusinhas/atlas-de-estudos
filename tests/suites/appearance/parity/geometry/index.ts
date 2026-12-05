import { mkdir } from "node:fs/promises";
import { dirname } from "node:path";
import type { Page } from "@playwright/test";
import { PNG } from "pngjs";
import { comparePixels } from "~/appearance/capture/frame";
import { observeAnchors } from "./anchors";
import { compareAnchors, compareControls } from "./compare";
import { compareGaps } from "./gaps";

export async function compareAutoLayout(
  reference: Page,
  candidate: Page,
  prefix: string,
) {
  await mkdir(dirname(prefix), { recursive: true });
  const [[left, first], [right, second]] = await Promise.all([
    observe(reference, `${prefix}-reference.png`),
    observe(candidate, `${prefix}-candidate.png`),
  ]);
  const issues = compareAnchors(left, right);
  const spacing = compareGaps(left, right, first, second);
  issues.push(...spacing.issues, ...compareControls(left, right, first, second));
  const sameViewport = first.width === second.width && first.height === second.height;
  const pixels = sameViewport
    ? await comparePixels(first, second, `${prefix}-diff.png`, false)
    : null;
  if (!pixels) {
    issues.push("as janelas capturadas têm dimensões diferentes");
  } else if (pixels.ratio > 0.01) {
    issues.push(
      `${(pixels.ratio * 100).toFixed(2)}% dos pixels da janela diferem (limite 1%)`,
    );
  }

  return {
    issues,
    pixels,
    layout: {
      anchors: [left.anchors.length, right.anchors.length],
      pairedGaps: spacing.paired,
      scroll: [left.scroll, right.scroll],
    },
  };
}

async function observe(page: Page, path: string) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
  });
  const anchors = await observeAnchors(page);
  const capture = await page.screenshot({
    path,
    scale: "css",
    animations: "allow",
    caret: "hide",
  });

  return [anchors, PNG.sync.read(capture)] as const;
}
