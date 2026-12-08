import type { Lens } from "~/ui/scene/camera";
import type { Contact } from "~/ui/scene/floor";
import type { Model } from "~/ui/scene/geometry";
import type { Orbit } from "~/ui/scene/motion";
import { tone } from "~/ui/scene/palette";
import type { Style } from "~/ui/scene/pen";
import { Bodies } from "./bodies";
import { Strokes } from "./strokes";

export type Surface = HTMLCanvasElement | OffscreenCanvas;

export type Bench = {
  canvas: Surface;
  gl: WebGLRenderingContext;
  pipeline: Pipeline;
};

const options: WebGLContextAttributes = {
  alpha: true,
  antialias: true,
  depth: true,
  stencil: false,
  premultipliedAlpha: true,
  preserveDrawingBuffer: false,
  powerPreference: "low-power",
};

export function context(canvas: Surface, stencil = false) {
  const settings = { ...options, stencil };

  return canvas.getContext("webgl", settings) as WebGLRenderingContext | null;
}

export function bench(): Bench | null {
  const canvas =
    typeof OffscreenCanvas === "function"
      ? new OffscreenCanvas(1, 1)
      : document.createElement("canvas");
  const gl = context(canvas, true);

  return gl ? { canvas, gl, pipeline: new Pipeline(gl) } : null;
}

export class Pipeline {
  private readonly bodies: Bodies;
  private readonly strokes: Strokes;
  private readonly parallel: KHR_parallel_shader_compile | null;

  constructor(private readonly gl: WebGLRenderingContext) {
    this.parallel = gl.getExtension("KHR_parallel_shader_compile");
    this.bodies = new Bodies(gl);
    this.strokes = new Strokes(gl);
    gl.enable(gl.DEPTH_TEST);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);
  }

  get failed() {
    return this.bodies.failed || this.strokes.failed;
  }

  load({ surface, lines }: Model, contact: Contact) {
    this.bodies.load(surface, contact);
    this.strokes.load(lines);
  }

  ready() {
    return this.bodies.ready(this.parallel) && this.strokes.ready(this.parallel);
  }

  paint(colors: Float32Array, lens: Lens, style: Style) {
    const ink = colors.subarray(tone.ink * 3, tone.ink * 3 + 3);

    this.bodies.paint(colors, ink, lens, style);
    this.strokes.paint(ink, lens, style);
  }

  render(orbit: Orbit) {
    const gl = this.gl;

    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);
    this.bodies.draw(orbit);
    this.strokes.draw(orbit);
  }
}
