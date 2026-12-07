import type { Rig } from "~/ui/scene/motion";

export type Shot = {
  mesh: Float32Array;
  setup: Rig;
  grain: number;
};

type Surface = Pick<
  HTMLCanvasElement,
  "clientWidth" | "clientHeight" | "width" | "height"
>;

export function fit(canvas: Surface, grain: number) {
  const width = Math.max(1, Math.round(canvas.clientWidth / grain));
  const height = Math.max(1, Math.round(canvas.clientHeight / grain));
  const changed = width !== canvas.width || height !== canvas.height;

  if (changed) {
    canvas.width = width;
    canvas.height = height;
  }

  return changed;
}

export function reveal(canvas: HTMLCanvasElement) {
  canvas.setAttribute("data-ready", "");
}

export function copy(target: HTMLCanvasElement, source: HTMLCanvasElement) {
  const brush = target.getContext("2d");

  if (brush) {
    brush.clearRect(0, 0, target.width, target.height);
    brush.drawImage(source, 0, 0);
    reveal(target);
  }
}
