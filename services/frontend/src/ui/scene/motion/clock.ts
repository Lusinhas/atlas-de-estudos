import { advance, due, type Presence, wanted } from "./policy";

export interface Drawable {
  readonly canvas: HTMLCanvasElement;
  readonly live: boolean;
  time: number;
  draw(time: number): boolean;
}

type Entry = Presence & { stage: Drawable };

export class Clock {
  private entries: Entry[] = [];
  private readonly motion = matchMedia("(prefers-reduced-motion: reduce)");
  private readonly observer = new IntersectionObserver((records) => this.see(records));
  private request = 0;
  private last = 0;

  constructor() {
    this.motion.addEventListener("change", () => this.refresh());
    document.addEventListener("visibilitychange", () => this.wake());
  }

  add(stage: Drawable) {
    this.entries.push({ stage, visible: false, still: false });
    this.observer.observe(stage.canvas);
  }

  refresh(stage?: Drawable) {
    for (const entry of this.entries) {
      if (!stage || entry.stage === stage) {
        entry.still = false;
      }
    }

    this.wake();
  }

  remove(stage: Drawable) {
    this.entries = this.entries.filter((entry) => entry.stage !== stage);
    this.observer.unobserve(stage.canvas);
  }

  private see(records: IntersectionObserverEntry[]) {
    for (const record of records) {
      const entry = this.entries.find((item) => item.stage.canvas === record.target);

      if (entry) {
        entry.visible = record.isIntersecting;
      }
    }

    this.wake();
  }

  private wake() {
    if (document.hidden) {
      cancelAnimationFrame(this.request);
      this.request = 0;
    } else if (!this.request) {
      this.request = requestAnimationFrame(this.tick);
    }
  }

  private readonly tick = (now: number) => {
    const reduced = this.motion.matches;
    const step = !reduced && due(now, this.last);
    let pending = false;

    this.request = 0;

    for (let index = 0; index < this.entries.length; index++) {
      pending = this.render(this.entries[index], reduced, step, now) || pending;
    }

    this.last = step ? now : this.last;

    if (pending) {
      this.wake();
    }
  };

  private render(entry: Entry, reduced: boolean, step: boolean, now: number) {
    const { stage } = entry;

    if (!wanted(entry, reduced, stage.live)) {
      return false;
    }

    if (reduced) {
      entry.still = stage.draw(0);
    } else if (step) {
      stage.time = advance(stage.time, now, this.last);
      stage.draw(stage.time);
    }

    return !reduced || !entry.still;
  }
}
