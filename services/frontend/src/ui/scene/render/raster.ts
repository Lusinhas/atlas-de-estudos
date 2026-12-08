import { camera, type Lens } from "~/ui/scene/camera";
import type { Contact } from "~/ui/scene/floor";
import type { Model } from "~/ui/scene/geometry";
import { context, Pipeline, type Style, type Surface } from "~/ui/scene/gpu";
import type { Rig } from "~/ui/scene/motion";

export type Shot = {
  shape: Model;
  setup: Rig;
  shadow: Contact;
};

export type Bench = {
  canvas: Surface;
  gl: WebGLRenderingContext;
  pipeline: Pipeline;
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

export function aim({ shape, setup, shadow }: Shot, canvas: Box) {
  const lens = camera(setup, canvas.width / Math.max(1, canvas.height), shape, shadow);

  return { lens, style: style(canvas, lens) };
}

export function style(canvas: Box, lens: Lens): Style {
  const ratio = canvas.height / Math.max(1, canvas.clientHeight);
  const small = Math.min(canvas.clientWidth, canvas.clientHeight) <= 64;
  const unit = (lens.reach * canvas.height) / 2;
  const spacing = (small ? 3.4 : 4.6) * ratio;

  return {
    pen: (small ? 1.5 : 1.35) * ratio,
    density: unit / spacing,
    crossing: small ? 0 : 1,
    least: small ? 0.9 : 0,
  };
}

export function bench(): Bench | null {
  const canvas =
    typeof OffscreenCanvas === "function"
      ? new OffscreenCanvas(1, 1)
      : document.createElement("canvas");
  const gl = context(canvas);

  return gl ? { canvas, gl, pipeline: new Pipeline(gl) } : null;
}

export function reveal(canvas: HTMLCanvasElement) {
  if (!canvas.hasAttribute("data-ready")) {
    canvas.setAttribute("data-ready", "");
  }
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
