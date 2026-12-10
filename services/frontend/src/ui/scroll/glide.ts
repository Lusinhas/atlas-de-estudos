import { motionDuration, motionEasing } from "~/ui/interaction";
import { arrive, depart } from "./arrival";

const id = "atlas-glide";
const stops = ["wheel", "touchstart", "pointerdown", "keydown"] as const;
let running: Animation | undefined;

export function glide(target: HTMLElement, href: string) {
  const from = scrollY;

  running?.cancel();
  depart();

  target.scrollIntoView({ block: "start", behavior: "instant" });
  const to = scrollY;
  scrollTo({ top: from, behavior: "instant" });

  if (Math.abs(to - from) < 1) {
    arrive(target, href);
    return;
  }

  running = document.documentElement.animate([], {
    id,
    duration: span(Math.abs(to - from)),
    easing: motionEasing("--ease-in-out", "ease-in-out"),
  });
  follow(running, from, to);
  void running.finished.then(
    () => arrive(target, href),
    () => undefined,
  );
}

function span(distance: number) {
  const base = motionDuration("--duration-slow", 260);

  return Math.min(base * 3, base + distance * 0.35);
}

function follow(motion: Animation, from: number, to: number) {
  const stop = () => motion.cancel();
  const step = () => {
    if (motion.playState === "idle") {
      return;
    }

    const progress = motion.effect?.getComputedTiming().progress ?? 1;
    scrollTo({ top: from + (to - from) * progress, behavior: "instant" });

    if (motion.playState !== "finished") {
      requestAnimationFrame(step);
    }
  };

  for (const name of stops) {
    addEventListener(name, stop, { capture: true, passive: true });
  }

  void motion.finished
    .catch(() => undefined)
    .finally(() => {
      for (const name of stops) {
        removeEventListener(name, stop, true);
      }
    });
  requestAnimationFrame(step);
}
