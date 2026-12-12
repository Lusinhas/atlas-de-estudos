import { motionDuration, motionEasing } from "~/ui/interaction/tokens";
import { reducedMotion } from "./size";

const id = "atlas-flip";

export function flip(elements: Iterable<HTMLElement>, change: () => void) {
  const before = new Map(
    [...elements].map((element) => [element, element.getBoundingClientRect()]),
  );

  for (const element of before.keys()) {
    element
      .getAnimations()
      .find((animation) => animation.id === id)
      ?.cancel();
  }

  change();

  if (reducedMotion()) {
    return;
  }

  for (const [element, rect] of before) {
    slide(element, rect);
  }
}

function slide(element: HTMLElement, rect: DOMRect) {
  if (!element.isConnected) {
    return;
  }

  const now = element.getBoundingClientRect();
  const x = rect.left - now.left;
  const y = rect.top - now.top;

  if (Math.abs(x) < 1 && Math.abs(y) < 1) {
    return;
  }

  element.animate([{ translate: `${x}px ${y}px` }, { translate: "0 0" }], {
    id,
    duration: motionDuration("--duration-base", 180),
    easing: motionEasing("--ease-snap", "ease-out"),
  });
}
