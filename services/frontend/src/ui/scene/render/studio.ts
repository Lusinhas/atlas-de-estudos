import { type Bench, bench } from "~/ui/scene/gpu";
import { Orbit } from "~/ui/scene/motion";
import { onScheme, sample } from "~/ui/scene/palette";
import { aim, density, fit, present, type Shot } from "./raster";

type Job = Shot & { target: HTMLCanvasElement };

const budget = 8;
const rest = 2000;

export class Studio {
  private queue: Job[] = [];
  private bench: Bench | null = null;
  private frame = 0;
  private timer = 0;
  private readonly mounted = new Set<Job>();

  constructor() {
    onScheme(() => this.retake());
  }

  request(job: Job) {
    this.mounted.add(job);
    this.queue.push(job);
    this.wake();

    return () => {
      this.mounted.delete(job);
      this.queue = this.queue.filter((item) => item !== job);
    };
  }

  private retake() {
    this.queue = [...this.mounted];
    this.wake();
  }

  private wake() {
    clearTimeout(this.timer);

    if (!this.frame && this.queue.length) {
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

  private shoot({ canvas, pipeline }: Bench, job: Job) {
    const orbit = new Orbit(job.setup);

    fit(job.target, Math.max(2, density()));
    canvas.width = job.target.width;
    canvas.height = job.target.height;
    orbit.update(0);
    const { lens, style } = aim(job, job.target);

    pipeline.load(job.shape, job.shadow);
    pipeline.paint(sample(job.target), lens, style);
    pipeline.render(orbit);
    present(job.target, canvas);
  }

  private open() {
    if (!this.bench || this.bench.gl.isContextLost()) {
      this.bench = bench();
    }

    return this.bench;
  }

  private close() {
    this.bench?.gl.getExtension("WEBGL_lose_context")?.loseContext();
    this.bench = null;
  }
}
