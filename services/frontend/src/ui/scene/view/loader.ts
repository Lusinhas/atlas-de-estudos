import type { Settings } from "~/ui/scene/render";
import { read } from "./settings";

type Stop = () => void;
type Play = (
  canvas: HTMLCanvasElement,
  settings: Settings,
) => Promise<Stop | undefined>;

const claimed = new WeakSet<HTMLCanvasElement>();
let renderer: Promise<Play | undefined> | undefined;

export function watch(frame: HTMLElement, settings: Settings): Stop {
  const canvas = frame.querySelector("canvas");

  if (!canvas || claimed.has(canvas) || !supported()) {
    return () => {};
  }

  const launch = new Launch(canvas, settings);

  return () => launch.cancel();
}

export function playScenes(root: ParentNode) {
  for (const frame of root.querySelectorAll<HTMLElement>("[data-scene]")) {
    watch(frame, read(frame));
  }
}

class Launch {
  private active = true;
  private stop: Stop | undefined;
  private readonly observer: IntersectionObserver;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly settings: Settings,
  ) {
    claimed.add(canvas);
    this.observer = new IntersectionObserver((records) => this.enter(records));
    this.observer.observe(canvas);
  }

  cancel() {
    this.active = false;
    this.observer.disconnect();
    this.stop?.();
    claimed.delete(this.canvas);
  }

  private enter(records: IntersectionObserverEntry[]) {
    if (records.some((record) => record.isIntersecting)) {
      this.observer.disconnect();
      idle(() => this.start());
    }
  }

  private async start() {
    const play = await load();
    const stop = await play?.(this.canvas, this.settings).catch(() => undefined);

    if (this.active) {
      this.stop = stop;
    } else {
      stop?.();
    }
  }
}

function supported() {
  return (
    typeof IntersectionObserver === "function" && typeof ResizeObserver === "function"
  );
}

function idle(task: () => void) {
  if (typeof requestIdleCallback === "function") {
    requestIdleCallback(task, { timeout: 1500 });
  } else {
    setTimeout(task, 300);
  }
}

function load() {
  renderer ??= import("~/ui/scene/render").then(
    (module) => module.play,
    () => undefined,
  );

  return renderer;
}
