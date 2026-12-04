import type { AssetRef, FormulaGuideDto } from "@atlas/core";

export function formulaGuide(guide: FormulaGuideDto | undefined, assets: AssetRef[]) {
  const example = guide?.example;
  const figure = example?.figure;

  if (!guide || !example || !figure) {
    return guide;
  }

  const matches = assets.filter(
    (asset) =>
      asset.alt === figure.alt &&
      asset.caption === figure.caption &&
      asset.width === figure.width &&
      asset.height === figure.height,
  );
  const [asset] = matches;

  if (matches.length !== 1 || !asset?.key) {
    return guide;
  }

  return {
    ...guide,
    example: { ...example, figure: { ...figure, assetKey: asset.key } },
  };
}
