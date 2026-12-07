import { context, Pipeline } from "~/ui/scene/gpu";
import { camera, Orbit } from "~/ui/scene/motion";
import { palette } from "~/ui/scene/palette";
import { copy, fit, type Shot } from "./raster";

type Job = Shot & { target: HTMLCanvasElement };

type Bench = {
  canvas: HTMLCanvasElement;
  gl: WebGLRenderingContext;
  pipeline: Pipeline;
};

const budget = 8;
const rest = 2000;

export class Studio {
  private queue: Job[] = [];
  private bench: Bench | null = null;
  private frame = 0;
  private timer = 0;

  request(job: Job) {
    this.queue.push(job);
    this.wake();

    return () => {
      this.queue = this.queue.filter((item) => item !== job);
    };
  }

  private wake() {
    clearTimeout(this.timer);

    if (!this.frame) {
      this.frame = requestAnimationFrame(this.pump);
    }
  }

  private readonly pump = (now: number) => {
    const bench = this.open();

    this.frame = 0;

    if (!bench || bench.pipeline.failed) {
      this.queue = [];
    } else if (bench.pipeline.ready()) {
      this.drain(bench, now);
    }

    if (this.queue.length) {
      this.wake();
    } else {
      this.timer = window.setTimeout(() => this.close(), rest);
    }
  };

  private drain(bench: Bench, start: number) {
    for (let job = this.queue.shift(); job; job = this.queue.shift()) {
      this.shoot(bench, job);

      if (performance.now() - start > budget) {
        return;
      }
    }
  }

  private shoot({ canvas, pipeline }: Bench, { target, mesh, setup, grain }: Job) {
    const orbit = new Orbit(setup);
    const colors = palette(getComputedStyle(target));

    fit(target, grain);
    canvas.width = target.width;
    canvas.height = target.height;
    orbit.update(0);
    pipeline.load(mesh, setup.floor);
    pipeline.paint(colors, camera(setup, canvas.width / canvas.height));
    pipeline.render(orbit);
    copy(target, canvas);
  }

  private open() {
    if (this.bench && !this.bench.gl.isContextLost()) {
      return this.bench;
    }

    const canvas = document.createElement("canvas");
    const gl = context(canvas);

    this.bench = gl ? { canvas, gl, pipeline: new Pipeline(gl) } : null;

    return this.bench;
  }

  private close() {
    this.bench?.gl.getExtension("WEBGL_lose_context")?.loseContext();
    this.bench = null;
  }
}
