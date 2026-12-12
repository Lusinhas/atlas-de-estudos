import { stored } from "~/ui/scene/cache";
import { onScheme } from "~/ui/scene/palette";
import type { Settings } from "~/ui/scene/render";

export type Stop = () => void;
type Play = (
  canvas: HTMLCanvasElement,
  settings: Settings,
  done?: () => void,
) => Promise<Stop | undefined>;

const patience = 100;
let renderer: Promise<Play | undefined> | undefined;

export function waits(first: boolean, visible: boolean) {
  return !(first && visible);
}

export class Launch {
  private active = true;
  private first = true;
  private stop: Stop | undefined;
  private readonly observer: IntersectionObserver;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly settings: Settings,
  ) {
    this.observer = new IntersectionObserver((records) => this.enter(records));
    this.observer.observe(canvas);
  }

  cancel() {
    this.active = false;
    this.observer.disconnect();
    this.stop?.();
  }

  private enter(records: IntersectionObserverEntry[]) {
    const visible = records.some((record) => record.isIntersecting);
    const delay = waits(this.first, visible);

    this.first = false;

    if (visible) {
      this.observer.disconnect();
      if (!this.settings.still) {
        void load();
      }

      void (delay ? idle(() => void this.start()) : this.start());
    }
  }

  private async start() {
    const key = this.settings.still ? stored().key(this.canvas, this.settings) : "";

    if (
      key &&
      (await stored()
        .paint(this.canvas, key)
        .catch(() => false))
    ) {
      this.stop = onScheme(() => void this.render());
      return;
    }

    await settled();
    await this.render();
  }

  private async render() {
    const keep = this.settings.still ? () => this.keep() : undefined;

    this.stop?.();
    const play = await load();
    const stop = await play?.(this.canvas, this.settings, keep).catch(() => undefined);

    if (this.active) {
      this.canvas.toggleAttribute("data-failed", !stop);
      this.stop = stop;
    } else {
      stop?.();
    }
  }

  private keep() {
    stored().store(this.canvas, stored().key(this.canvas, this.settings));
  }
}

function idle(task: () => void) {
  if (typeof requestIdleCallback === "function") {
    requestIdleCallback(task, { timeout: patience });
  } else {
    setTimeout(task, patience);
  }
}

function settled() {
  return document.activeViewTransition?.finished.catch(() => undefined);
}

function load() {
  renderer ??= import("~/ui/scene/render").then(
    (module) => module.play,
    () => undefined,
  );

  return renderer;
}
