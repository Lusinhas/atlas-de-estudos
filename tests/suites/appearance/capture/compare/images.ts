import type { capture, prepare } from "~/appearance/capture/frame";
import { comparePixels } from "~/appearance/capture/frame";
import { comparePaint } from "~/appearance/paint";
import { rasterIssue, saveRaster } from "~/appearance/raster";

export interface Comparison {
  issues: string[];
  pixels: { total: number; different: number; ratio: number } | null;
  raster?: Awaited<ReturnType<typeof saveRaster>>;
}

type Capture = Awaited<ReturnType<typeof capture>>;
type Region = Awaited<ReturnType<typeof prepare>>;

export async function measureImages(
  images: [Capture, Capture],
  [left, right]: [Region, Region],
  issues: string[],
  prefix: string,
): Promise<Comparison> {
  const [first, second] = images;
  const a = first.image;
  const b = second.image;
  const raster = await saveRaster(a, b, `${prefix}-raster.png`);
  const exact = rasterIssue(raster, "região");
  if (exact) {
    issues.push(exact);
  }

  if (!first.valid || !second.valid) {
    for (const [side, screenshot] of images.entries()) {
      if (!screenshot.valid) {
        issues.push(
          `${side ? "candidata" : "referência"}: região recortada ou sem conteúdo visual`,
        );
      }
    }

    return { issues, pixels: null, raster };
  }

  issues.push(...comparePaint(first.paint, second.paint, a, b));
  if (a.width !== b.width || a.height !== b.height) {
    return {
      issues: [...issues, "as capturas têm dimensões diferentes"],
      pixels: null,
      raster,
    };
  }

  const subpixel =
    left.dom.fractionX !== right.dom.fractionX ||
    left.dom.fractionY !== right.dom.fractionY;
  const pixels = await comparePixels(a, b, `${prefix}-diff.png`, subpixel);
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

  return { issues, pixels, raster };
}
