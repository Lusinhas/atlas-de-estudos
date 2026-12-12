import type { Settings } from "~/ui/scene/render";
import { Launch, type Stop } from "./launch";

const claimed = new WeakSet<HTMLCanvasElement>();

export function watch(frame: HTMLElement, settings: Settings): Stop {
  const canvas = frame.querySelector("canvas");

  if (!canvas || claimed.has(canvas)) {
    return () => {};
  }

  if (!supported()) {
    canvas.dataset.failed = "";
    return () => {};
  }

  const launch = new Launch(canvas, settings);

  claimed.add(canvas);

  return () => {
    launch.cancel();
    claimed.delete(canvas);
  };
}

function supported() {
  return (
    typeof IntersectionObserver === "function" && typeof ResizeObserver === "function"
  );
}
