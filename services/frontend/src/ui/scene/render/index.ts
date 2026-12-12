import { contact } from "~/ui/scene/floor";
import { build } from "~/ui/scene/models";
import { type Framing, rig, type Variant } from "~/ui/scene/motion";
import { isModel } from "~/ui/scene/presets";
import { Clock } from "./clock";
import type { Shot } from "./raster";
import { Stage } from "./stage";
import { Studio } from "./studio";

export type Settings = Framing & {
  model: string;
  variant: Variant;
};

let clock: Clock | undefined;
let studio: Studio | undefined;

export async function play(
  canvas: HTMLCanvasElement,
  settings: Settings,
  done?: () => void,
) {
  if (!isModel(settings.model)) {
    return undefined;
  }

  const shape = await build(settings.model);
  const setup = rig(settings);
  const spin = setup.still ? setup.opening : undefined;
  const shadow = contact(shape.surface, setup.floor, spin);
  const shot = { shape, setup, shadow, glyph: settings.variant === "glyph" };

  return settings.still ? photograph(canvas, shot, done) : animate(canvas, shot);
}

function photograph(target: HTMLCanvasElement, shot: Shot, done?: () => void) {
  studio ??= new Studio();

  return studio.request({ ...shot, target, done });
}

function animate(canvas: HTMLCanvasElement, shot: Shot) {
  clock ??= new Clock();

  const timer = clock;
  const stage: Stage = new Stage(canvas, shot, () => timer.refresh(stage));

  if (!stage.live) {
    canvas.setAttribute("data-failed", "");
    stage.dispose();

    return undefined;
  }

  timer.add(stage);

  return () => {
    timer.remove(stage);
    stage.dispose();
  };
}
