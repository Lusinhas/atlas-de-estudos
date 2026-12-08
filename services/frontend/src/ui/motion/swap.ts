import { flushSync } from "react-dom";
import { reducedMotion } from "./size";

const kind = "atlas-swap";
let current: ViewTransition | undefined;
let named: HTMLElement[] = [];

export function viewSwaps() {
  return !reducedMotion() && typeof document.startViewTransition === "function";
}

export function swapView(targets: HTMLElement | HTMLElement[], change: () => void) {
  if (!viewSwaps()) {
    flushSync(change);
    return Promise.resolve();
  }

  name(Array.isArray(targets) ? targets : [targets]);

  const transition = document.startViewTransition({
    update: () => flushSync(change),
    types: [kind],
  });

  current = transition;
  void transition.finished.finally(() => {
    if (current === transition) {
      current = undefined;
      release();
    }
  });

  return transition.updateCallbackDone;
}

function name(elements: HTMLElement[]) {
  release();
  named = elements;

  elements.forEach((element, index) => {
    element.style.viewTransitionName = `${kind}-${index}`;
    element.style.setProperty("view-transition-class", kind);
  });
}

function release() {
  for (const element of named) {
    element.style.removeProperty("view-transition-name");
    element.style.removeProperty("view-transition-class");
  }

  named = [];
}
