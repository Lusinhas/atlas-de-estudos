import { camera } from "~/ui/scene/camera";
import type { Contact } from "~/ui/scene/floor";
import type { Model } from "~/ui/scene/geometry";
import type { Bench, Surface } from "~/ui/scene/gpu";
import { Orbit, type Rig } from "~/ui/scene/motion";
import { sample } from "~/ui/scene/palette";
import { style } from "~/ui/scene/pen";

export type Shot = {
  shape: Model;
  setup: Rig;
  shadow: Contact;
  glyph: boolean;
};

type Box = Pick<HTMLCanvasElement, "clientWidth" | "clientHeight" | "width" | "height">;

const budget = 1_600_000;

export function density() {
  return Math.min(globalThis.devicePixelRatio || 1, 2);
}

export function fit(canvas: Box, scale: number) {
  const area = canvas.clientWidth * canvas.clientHeight * scale * scale;
  const shrink = area > budget ? Math.sqrt(budget / area) : 1;
  const width = Math.max(1, Math.round(canvas.clientWidth * scale * shrink));
  const height = Math.max(1, Math.round(canvas.clientHeight * scale * shrink));
  const changed = width !== canvas.width || height !== canvas.height;

  if (changed) {
    canvas.width = width;
    canvas.height = height;
  }

  return changed;
}

export function aim({ shape, setup, shadow, glyph }: Shot, canvas: Box) {
  const lens = camera(setup, canvas.width / Math.max(1, canvas.height), shape, shadow);

  return { lens, style: style(canvas, lens, glyph) };
}

export function reveal(canvas: HTMLCanvasElement) {
  if (!canvas.hasAttribute("data-ready")) {
    canvas.removeAttribute("data-failed");
    canvas.setAttribute("data-ready", "");
  }
}

export function unavailable(canvas: HTMLCanvasElement) {
  canvas.removeAttribute("data-ready");
  canvas.removeAttribute("data-moving");
  canvas.setAttribute("data-failed", "");
}

export function present(target: HTMLCanvasElement, source: Surface) {
  const view = "transferToImageBitmap" in source && target.getContext("bitmaprenderer");

  if (view) {
    view.transferFromImageBitmap(source.transferToImageBitmap());
  } else {
    const brush = target.getContext("2d");

    brush?.clearRect(0, 0, target.width, target.height);
    brush?.drawImage(source, 0, 0);
  }

  reveal(target);
}

export function shoot(
  { canvas, pipeline }: Bench,
  job: Shot & { target: HTMLCanvasElement },
) {
  const orbit = new Orbit(job.setup);

  fit(job.target, Math.max(2, density()));
  canvas.width = job.target.width;
  canvas.height = job.target.height;
  orbit.update(0);
  const { lens, style: look } = aim(job, job.target);

  pipeline.load(job.shape, job.shadow);
  pipeline.paint(sample(job.target), lens, look);
  pipeline.render(orbit);
  present(job.target, canvas);
}
