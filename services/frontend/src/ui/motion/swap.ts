import { flushSync } from "react-dom";
import { reducedMotion } from "./size";

const name = "atlas-swap";

export function swapView(element: HTMLElement, change: () => void) {
  if (reducedMotion() || !document.startViewTransition) {
    flushSync(change);
    return;
  }

  element.style.viewTransitionName = name;

  const transition = document.startViewTransition({
    update: () => flushSync(change),
    types: [name],
  });

  void transition.finished.finally(() => {
    element.style.viewTransitionName = "";
  });
}
