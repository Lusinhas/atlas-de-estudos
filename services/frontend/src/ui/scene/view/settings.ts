import type { Preset, Variant } from "~/ui/scene/motion";
import type { Model } from "~/ui/scene/presets";
import type { Settings } from "~/ui/scene/render";

export type Choice = {
  preset?: Preset;
  still?: boolean;
  orbit?: boolean;
  floor?: boolean;
  variant?: Variant;
};

export function resolve(model: Model, choice: Choice): Settings {
  const preset = choice.preset ?? "band";
  const variant = choice.variant ?? "illustration";
  const glyph = variant === "glyph";
  const still = glyph || (choice.still ?? false);

  return {
    model,
    preset,
    still,
    variant,
    orbit: !still && (choice.orbit ?? preset === "band"),
    floor: !glyph && (choice.floor ?? (still || preset === "hero")),
  };
}

export function marks(settings: Settings) {
  return {
    "data-scene": settings.model,
    "data-preset": settings.preset === "band" ? undefined : settings.preset,
    "data-variant": settings.variant === "glyph" ? settings.variant : undefined,
    "data-still": flag(settings.still),
    "data-orbit": flag(settings.orbit),
    "data-floor": flag(settings.floor),
  };
}

function flag(on: boolean) {
  return on ? "" : undefined;
}
