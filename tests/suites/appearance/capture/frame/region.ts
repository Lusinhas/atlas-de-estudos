import { expect, type Locator } from "@playwright/test";
import { PNG } from "pngjs";
import { inspect, RegionError, visibleText } from "~/appearance/capture/dom";
import { pending } from "~/appearance/visual/capture";
import { aligned } from "./alignment";
import { painted } from "./pixels";
import { semantics } from "./semantics";

const timeout = 12_000;

export async function prepare(
  region: Locator,
  expected?: string,
  motion: "reduce" | "no-preference" = "reduce",
) {
  await region.first().waitFor({ state: "visible", timeout });

  if ((await region.count()) !== 1) {
    throw new RegionError("o seletor precisa identificar uma única região");
  }

  const page = region.page();
  await page.emulateMedia({ colorScheme: "light", reducedMotion: motion });
  await region
    .getByText(pending)
    .filter({ visible: true })
    .first()
    .waitFor({ state: "hidden", timeout });

  if (expected) {
    await region.filter({ hasText: expected }).waitFor({ state: "visible", timeout });
  }

  await expect
    .poll(
      () =>
        region.evaluate((element) =>
          element.checkVisibility({ opacityProperty: true, visibilityProperty: true }),
        ),
      { timeout },
    )
    .toBe(true);

  const dom = await inspect(region);
  const text = await visibleText(region);
  const roles = semantics(await region.ariaSnapshotJSON({ timeout }));

  if (pending.test(text)) {
    throw new RegionError("região ainda em carregamento");
  }

  if (!dom.visible || (!text && !dom.drawing && !roles.length)) {
    throw new RegionError("região vazia ou invisível");
  }

  return { dom, roles, text, region };
}

export type Region = Awaited<ReturnType<typeof prepare>>;

export async function capture(shot: Region, other: Region, file: string) {
  const { dom, region } = shot;
  const clip = {
    x: dom.x,
    y: dom.y,
    width: edge(dom.width, other.dom.width),
    height: edge(dom.height, other.dom.height),
  };
  const bytes = await aligned(shot, async () => {
    const fixed = await region.evaluate((node) => {
      if (getComputedStyle(node).position !== "fixed") {
        return null;
      }

      const { left, top } = node.getBoundingClientRect();
      return { x: Math.round(left), y: Math.round(top) };
    });

    return region.page().screenshot({
      path: file,
      clip: fixed ? { ...clip, ...fixed } : clip,
      fullPage: !fixed,
      scale: "css",
      animations: "disabled",
      caret: "hide",
      timeout,
    });
  });
  const image = PNG.sync.read(bytes);

  if (image.width !== clip.width || image.height !== clip.height || !painted(image)) {
    throw new RegionError("região recortada ou sem conteúdo visual");
  }

  return image;
}

function edge(own: number, paired: number) {
  return Math.round(Math.abs(own - paired) <= 0.5 ? Math.min(own, paired) : own);
}
