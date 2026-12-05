import { mkdir, rm } from "node:fs/promises";
import { dirname } from "node:path";
import type { Locator } from "@playwright/test";
import { capture, comparePixels, prepare, RegionError, structure } from "./frame";

export interface Comparison {
  issues: string[];
  pixels: { total: number; different: number; ratio: number } | null;
}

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

  const [a, b] = images;

  if (a.width !== b.width || a.height !== b.height) {
    return {
      issues: [...issues, "as capturas têm dimensões diferentes"],
      pixels: null,
    };
  }

  const subpixel =
    left.dom.fractionX !== right.dom.fractionX ||
    left.dom.fractionY !== right.dom.fractionY;
  const pixels = await comparePixels(a, b, files[2], subpixel);
  const { ratio } = pixels;

  if (ratio > 0.01) {
    issues.push(`${(100 * ratio).toFixed(2)}% dos pixels diferem (limite 1%)`);
    const properties = Object.keys(left.dom.style) as (keyof typeof left.dom.style)[];
    const changed = properties.filter(
      (key) => left.dom.style[key] !== right.dom.style[key],
    );

    if (changed.length) {
      issues.push(`propriedades visuais alteradas: ${changed.join(", ")}`);
    }
  }

  return { issues, pixels };
}

async function pair<T>(
  reference: Promise<T>,
  candidate: Promise<T>,
): Promise<[T, T] | Comparison> {
  const results = await Promise.allSettled([reference, candidate]);
  const [left, right] = results;

  if (left.status === "fulfilled" && right.status === "fulfilled") {
    return [left.value, right.value];
  }

  const issues = results.flatMap((result, side) => {
    if (result.status !== "rejected") {
      return [];
    }

    const reason =
      result.reason instanceof RegionError
        ? result.reason.message
        : "não foi possível carregar e capturar a região";
    return [`${side ? "candidata" : "referência"}: ${reason}`];
  });

  return { issues, pixels: null };
}
