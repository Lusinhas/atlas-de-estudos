import { build, type Model } from "~/ui/scene/models";
import { type Drawable, Orbit } from "~/ui/scene/motion";
import { palette } from "~/ui/scene/palette";
import { Pipeline } from "./pipeline";

const options: WebGLContextAttributes = {
  alpha: true,
  antialias: false,
  depth: true,
  stencil: false,
  premultipliedAlpha: true,
  preserveDrawingBuffer: false,
  powerPreference: "low-power",
};

export class Stage implements Drawable, EventListenerObject {
  time = 0;
  private pipeline: Pipeline | null = null;
  private lost = false;
  private shown = false;
  private readonly gl: WebGLRenderingContext | null;
  private readonly mesh: Float32Array;
  private readonly colors: Float32Array;
  private readonly orbit = new Orbit();

  constructor(
    readonly canvas: HTMLCanvasElement,
    model: Model,
    private readonly restored: () => void,
  ) {
    this.gl = canvas.getContext("webgl", options);
    this.mesh = build(model);
    this.colors = palette(getComputedStyle(canvas));

    canvas.addEventListener("webglcontextlost", this);
    canvas.addEventListener("webglcontextrestored", this);
    this.setup();
  }

  get live() {
    return !this.lost && this.pipeline !== null && !this.pipeline.failed;
  }

  draw(time: number) {
    if (!this.live || !this.pipeline?.ready()) {
      return false;
    }

    this.orbit.update(time);
    this.pipeline.render(this.orbit);
    this.reveal();

    return true;
  }

  dispose() {
    this.canvas.removeEventListener("webglcontextlost", this);
    this.canvas.removeEventListener("webglcontextrestored", this);
    this.lost = true;
    this.gl?.getExtension("WEBGL_lose_context")?.loseContext();
  }

  handleEvent(event: Event) {
    if (event.type === "webglcontextlost") {
      event.preventDefault();
      this.lost = true;

      return;
    }

    this.lost = false;
    this.setup();
    this.restored();
  }

  private setup() {
    const gl = this.gl;

    this.pipeline =
      gl && !gl.isContextLost() ? new Pipeline(gl, this.mesh, this.colors) : null;
  }

  private reveal() {
    if (!this.shown) {
      this.shown = true;
      this.canvas.setAttribute("data-ready", "");
    }
  }
}
