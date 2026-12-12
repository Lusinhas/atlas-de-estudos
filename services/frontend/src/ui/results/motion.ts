import { motionDuration, motionEasing } from "~/ui/interaction";
import { reducedMotion } from "~/ui/motion";

const visible = { opacity: 1, transform: "translateY(0)" };

export function animateRows(rows: Element[], entering: boolean, signal: AbortSignal) {
  if (!rows.length || !Element.prototype.animate || signal.aborted || reducedMotion()) {
    return Promise.resolve();
  }

  const hidden = { opacity: 0, transform: `translateY(${entering ? 6 : -3}px)` };
  const timing = motion(entering);
  const stagger = entering ? motionDuration("--stagger", 24) : 0;
  const animations = rows.map((row, index) =>
    row.animate(entering ? [hidden, visible] : [visible, hidden], {
      ...timing,
      id: "atlas-row",
      fill: "backwards",
      delay: Math.min(index, 5) * stagger,
    }),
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
