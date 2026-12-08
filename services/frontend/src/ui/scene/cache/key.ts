import type { Settings } from "~/ui/scene/render";

type Size = Pick<HTMLCanvasElement, "clientWidth" | "clientHeight">;

export function shelfKey(settings: Settings, size: Size, colors: ArrayLike<number>) {
  const tones = Array.from(colors, (value) => value.toFixed(3)).join(",");
  const scale = Math.min(globalThis.devicePixelRatio || 1, 2);

  return [
    settings.model,
    settings.variant,
    settings.preset,
    settings.floor ? "floor" : "plain",
    `${size.clientWidth}x${size.clientHeight}@${scale}`,
    tones,
  ].join("|");
}
