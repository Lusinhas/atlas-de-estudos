import { context, Pipeline } from "~/ui/scene/gpu";
import { type Drawable, Orbit } from "~/ui/scene/motion";
import { onScheme, sample } from "~/ui/scene/palette";
import { aim, density, fit, reveal, type Shot, unavailable } from "./raster";

export class Stage implements Drawable, EventListenerObject {
  time = 0;
  private pipeline: Pipeline | null = null;
  private painted = false;
  private lost = false;
  private frame: ReturnType<typeof aim>;
  private readonly gl: WebGLRenderingContext | null;
  private readonly orbit: Orbit;
  private readonly sizer = new ResizeObserver(() => this.resize());
  private readonly release: () => void;

  constructor(
    readonly canvas: HTMLCanvasElement,
    private readonly shot: Shot,
    private readonly changed: () => void,
  ) {
    fit(canvas, density());
    this.gl = context(canvas);
    this.frame = aim(shot, canvas);
    this.orbit = new Orbit(shot.setup);
    this.release = onScheme(() => this.repaint());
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
      if (pipeline?.failed) {
        unavailable(this.canvas);
      }

      return false;
    }

    if (!this.painted) {
      pipeline.paint(sample(this.canvas), this.frame.lens, this.frame.style);
      this.painted = true;
    }

    this.orbit.update(time);
    pipeline.render(this.orbit);
    reveal(this.canvas);

    return true;
  }

  dispose() {
    this.sizer.disconnect();
    this.release();
    this.canvas.removeEventListener("webglcontextlost", this);
    this.canvas.removeEventListener("webglcontextrestored", this);
    this.lost = true;
    this.gl?.getExtension("WEBGL_lose_context")?.loseContext();
  }

  handleEvent(event: Event) {
    if (event.type === "webglcontextlost") {
      event.preventDefault();
      this.lost = true;
      unavailable(this.canvas);
      this.changed();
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
    this.pipeline?.load(this.shot.shape, this.shot.shadow);
  }

  private resize() {
    if (fit(this.canvas, density())) {
      this.frame = aim(this.shot, this.canvas);
      this.repaint();
    }
  }

  private repaint() {
    this.painted = false;
    this.changed();
  }
}
