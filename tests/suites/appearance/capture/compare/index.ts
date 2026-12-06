import { mkdir, rm } from "node:fs/promises";
import { dirname } from "node:path";
import type { Locator } from "@playwright/test";
import { capture, prepare, structure } from "~/appearance/capture/frame";
import { type Comparison, measureImages } from "./images";
import { pair } from "./pair";

export type { Comparison };

export async function compareRegion(
  reference: Locator,
  candidate: Locator,
  prefix: string,
  options: {
    horizontal?: boolean;
    expected?: string;
    motion?: "reduce" | "no-preference";
  } = {},
): Promise<Comparison> {
  const files = ["reference", "candidate", "diff"].map(
    (side) => `${prefix}-${side}.png`,
  );
  await mkdir(dirname(prefix), { recursive: true });
  await Promise.all(files.map((file) => rm(file, { force: true })));

  const source = (region: Locator) => region.page().url().split("#", 1)[0];

  if (source(reference) === source(candidate)) {
    return {
      issues: ["as páginas de referência e candidata têm a mesma URL"],
      pixels: null,
    };
  }

  const preparation = await pair(
    prepare(reference, options.expected, options.motion),
    prepare(candidate, options.expected, options.motion),
  );
  if ("issues" in preparation) {
    return preparation;
  }

  const [left, right] = preparation;
  const images = await pair(
    capture(left, right, files[0]),
    capture(right, left, files[1]),
  );
  if ("issues" in images) {
    return images;
  }

  const issues = structure(left, right, options.horizontal ?? false);
  const expected = options.expected?.normalize("NFC").replace(/\s+/g, " ").trim();

  if (expected && (!left.text.includes(expected) || !right.text.includes(expected))) {
    issues.push("o conteúdo esperado do acervo não aparece nas duas regiões");
  }

  return measureImages(images, preparation, issues, prefix);
}
