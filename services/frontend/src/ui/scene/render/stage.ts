import { context, type Lens, Pipeline } from "~/ui/scene/gpu";
import { camera, type Drawable, Orbit } from "~/ui/scene/motion";
import { palette } from "~/ui/scene/palette";
import { fit, reveal, type Shot } from "./raster";

export class Stage implements Drawable, EventListenerObject {
  time = 0;
  private pipeline: Pipeline | null = null;
  private painted = false;
  private lost = false;
  private shown = false;
  private lens: Lens;
  private readonly gl: WebGLRenderingContext | null;
  private readonly colors: Float32Array;
  private readonly orbit: Orbit;
  private readonly sizer = new ResizeObserver(() => this.resize());

  constructor(
    readonly canvas: HTMLCanvasElement,
    private readonly shot: Shot,
    private readonly changed: () => void,
  ) {
    this.gl = context(canvas);
    this.colors = palette(getComputedStyle(canvas));
    this.lens = camera(shot.setup, canvas.width / canvas.height);
    this.orbit = new Orbit(shot.setup);

    canvas.addEventListener("webglcontextlost", this);
    canvas.addEventListener("webglcontextrestored", this);
    this.sizer.observe(canvas);
    this.start();
  }

  get live() {
    return !this.lost && this.pipeline !== null && !this.pipeline.failed;
  }

  draw(time: number) {
    const pipeline = this.pipeline;

    if (!this.live || !pipeline?.ready()) {
      return false;
    }

    if (!this.painted) {
      pipeline.paint(this.colors, this.lens);
      this.painted = true;
    }

    this.orbit.update(time);
    pipeline.render(this.orbit);
    this.show();

    return true;
  }

  dispose() {
    this.sizer.disconnect();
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
    this.start();
    this.changed();
  }

  private start() {
    const gl = this.gl;

    this.painted = false;
    this.pipeline = gl && !gl.isContextLost() ? new Pipeline(gl) : null;
    this.pipeline?.load(this.shot.mesh, this.shot.setup.floor);
  }

  private resize() {
    if (fit(this.canvas, this.shot.grain)) {
      this.lens = camera(this.shot.setup, this.canvas.width / this.canvas.height);
      this.painted = false;
      this.changed();
    }
  }

  private show() {
    if (!this.shown) {
      this.shown = true;
      reveal(this.canvas);
    }
  }
}
