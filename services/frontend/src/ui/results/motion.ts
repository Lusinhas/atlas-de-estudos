import { motionDuration, motionEasing } from "~/ui/interaction";

const visible = { opacity: 1, transform: "translateY(0)" };

export function animateRows(rows: Element[], entering: boolean, signal: AbortSignal) {
  if (
    !rows.length ||
    !Element.prototype.animate ||
    signal.aborted ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    return Promise.resolve();
  }

  const hidden = { opacity: 0, transform: `translateY(${entering ? 6 : -3}px)` };
  const timing = motion(entering);
  const animations = rows.map((row) =>
    row.animate(entering ? [hidden, visible] : [visible, hidden], timing),
  );
  const cancel = () => {
    for (const animation of animations) {
      animation.cancel();
    }
  };
  signal.addEventListener("abort", cancel, { once: true });

  return Promise.allSettled(animations.map((animation) => animation.finished)).finally(
    () => signal.removeEventListener("abort", cancel),
  );
}

function motion(entering: boolean) {
  return entering
    ? {
        duration: motionDuration("--duration-base", 180),
        easing: motionEasing("--ease-out", "ease-out"),
      }
    : {
        duration: motionDuration("--duration-quick", 120),
        easing: motionEasing("--ease-in", "ease-in"),
      };
}
