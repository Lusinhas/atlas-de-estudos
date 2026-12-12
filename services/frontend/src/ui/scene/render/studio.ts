import { type Bench, bench } from "~/ui/scene/gpu";
import { onScheme } from "~/ui/scene/palette";
import { type Shot, shoot } from "./raster";

type Job = Shot & { target: HTMLCanvasElement; done?: () => void };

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
      this.settle();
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
      for (const job of this.queue) {
        job.target.dataset.failed = "";
      }

      this.queue = [];
    } else if (bench.pipeline.ready()) {
      this.drain(bench, now);
    }

    if (this.queue.length) {
      this.wake();
    } else {
      this.settle();
    }
  };

  private settle() {
    clearTimeout(this.timer);

    if (!this.mounted.size && !this.queue.length) {
      this.timer = window.setTimeout(() => this.close(), rest);
    }
  }

  private drain(bench: Bench, start: number) {
    for (let job = this.queue.shift(); job; job = this.queue.shift()) {
      shoot(bench, job);
      job.done?.();

      if (performance.now() - start > budget) {
        return;
      }
    }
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
