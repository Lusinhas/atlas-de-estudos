import { mkdir } from "node:fs/promises";
import { dirname } from "node:path";
import type { Page } from "@playwright/test";
import { PNG } from "pngjs";
import { compareApprovedPage } from "~/appearance/approved";
import { archiveControls, withArchiveControls } from "~/appearance/archives/scope";
import { comparePixels } from "~/appearance/capture/frame";
import { comparePaint, readPaint } from "~/appearance/paint";
import { discoverBoardRedesign } from "~/appearance/parity/institutions";
import { explainBoardRedesign } from "~/appearance/parity/institutions/report";
import { rasterIssue, saveRaster } from "~/appearance/raster";
import { observeAnchors } from "./anchors";
import { compareAnchors, compareControls } from "./compare";
import { compareGaps } from "./gaps";

export async function compareAutoLayout(
  reference: Page,
  candidate: Page,
  prefix: string,
) {
  await mkdir(dirname(prefix), { recursive: true });
  const scope = await archiveControls(reference, candidate);
  if (scope) {
    const [board] = await Promise.all([
      discoverBoardRedesign(reference, candidate, false),
      reference.screenshot({
        path: `${prefix}-reference.png`,
        scale: "css",
        caret: "hide",
      }),
      candidate.screenshot({
        path: `${prefix}-candidate.png`,
        scale: "css",
        caret: "hide",
      }),
    ]);
    const result = await withArchiveControls(scope, () =>
      measure(reference, candidate, `${prefix}-sem-seletor`, board),
    );
    if (!result)
      throw new Error(
        "Não foi possível restaurar o seletor de instituições após a comparação.",
      );
    return {
      ...result,
      archiveScope:
        "Painéis de instituições e atalho de simulados conferidos separadamente.",
    };
  }

  return measure(reference, candidate, prefix);
}

async function measure(
  reference: Page,
  candidate: Page,
  prefix: string,
  snapshot?: Awaited<ReturnType<typeof discoverBoardRedesign>>,
) {
  const [[left, first, leftPaint], [right, second, rightPaint], board] =
    await Promise.all([
      observe(reference, `${prefix}-reference.png`),
      observe(candidate, `${prefix}-candidate.png`),
      snapshot ??
        discoverBoardRedesign(reference, candidate).catch(() => ({
          issues: ["não foi possível verificar o seletor de instituições"],
        })),
    ]);
  const issues = compareAnchors(left, right);
  const spacing = compareGaps(left, right, first, second);
  issues.push(
    ...spacing.issues,
    ...compareControls(left, right, first, second),
    ...comparePaint(leftPaint, rightPaint, first, second),
  );
  const raster = await saveRaster(first, second, `${prefix}-raster.png`);
  const exact = rasterIssue(raster, "janela");
  if (exact) {
    issues.push(exact);
  }

  const whole = await compareApprovedPage(
    reference,
    candidate,
    `${prefix}-page`,
    "allow",
  );
  issues.push(...whole.issues);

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

  const removed = new Set(
    whole.removedGlobalFooter
      ? left.anchors
          .filter((anchor) => anchor.legacyFooter)
          .map(({ key }) => `componente ausente na candidata: ${key}`)
      : [],
  );
  const checked = explainBoardRedesign(
    issues.filter((issue) => !removed.has(issue)),
    left,
    board,
  );
  const expected = [
    ...(checked.expectedDifferences ?? []),
    ...(whole.expectedDifferences ?? []),
    ...issues
      .filter((issue) => removed.has(issue))
      .map((issue) => ({
        issue,
        reason: "O componente pertencia ao rodapé global retirado.",
      })),
  ];
  return {
    ...checked,
    expectedDifferences: expected.length ? expected : undefined,
    pixels,
    raster,
    pageRaster: whole.raster,
    normalizedPage: whole.normalized,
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
  const [anchors, paint] = await Promise.all([
    observeAnchors(page),
    readPaint(page.locator("html"), true),
  ]);
  const capture = await page.screenshot({
    path,
    scale: "css",
    animations: "allow",
    caret: "hide",
  });

  return [anchors, PNG.sync.read(capture), paint] as const;
}
