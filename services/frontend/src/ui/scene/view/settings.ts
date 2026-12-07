import type { Preset } from "~/ui/scene/motion";
import type { Model } from "~/ui/scene/presets";
import type { Settings } from "~/ui/scene/render";

export type Choice = {
  preset?: Preset;
  still?: boolean;
  orbit?: boolean;
  floor?: boolean;
  grain?: number;
};

export function resolve(model: Model, choice: Choice, width: number): Settings {
  const preset = choice.preset ?? "band";
  const still = choice.still ?? false;

  return {
    model,
    preset,
    still,
    orbit: !still && (choice.orbit ?? preset === "band"),
    floor: choice.floor ?? (preset === "hero" && !still),
    grain: choice.grain ?? texture(preset, still, width),
  };
}

export function marks(settings: Settings) {
  return {
    "data-scene": settings.model,
    "data-preset": settings.preset === "band" ? undefined : settings.preset,
    "data-still": flag(settings.still),
    "data-orbit": flag(settings.orbit),
    "data-floor": flag(settings.floor),
    "data-grain": settings.grain,
  };
}

function texture(preset: Preset, still: boolean, width: number) {
  if (still) {
    return width < 96 ? 2 : 3;
  }

  return preset === "hero" ? 3 : 4;
}

function flag(on: boolean) {
  return on ? "" : undefined;
}
