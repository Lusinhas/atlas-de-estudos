import { useEffect, useRef, useState } from "react";

const pending = new WeakMap<HTMLElement, () => void>();
const native = "opacity, translate, overlay, display";

export function afterMotion(element: Element, done: () => void) {
  let active = true;
  const running = element
    .getAnimations({ subtree: true })
    .filter((item) => own(item, element));

  void Promise.allSettled(running.map((item) => item.finished)).then(() => {
    if (active) {
      done();
    }
  });

  return () => {
    active = false;
  };
}

export function useExit<T extends HTMLElement>(open: boolean) {
  const ref = useRef<T>(null);
  const [mounted, setMounted] = useState(open);

  if (open && !mounted) {
    setMounted(true);
  }

  useEffect(() => {
    const element = ref.current;

    if (open || !element) {
      return;
    }

    return afterMotion(element, () => setMounted(false));
  }, [open]);

  return { ref, mounted, closing: mounted && !open };
}

export function watchPopovers(root: Document = document) {
  root.addEventListener("beforetoggle", markClosing, true);
  root.addEventListener("toggle", settleClosing, true);
}

function markClosing(event: Event) {
  const popover = popoverOf(event);

  if (!popover) {
    return;
  }

  pending.get(popover)?.();
  pending.delete(popover);

  if ((event as ToggleEvent).newState === "closed" && !ownMotion(popover)) {
    popover.dataset.closing = "";
  } else {
    delete popover.dataset.closing;
  }
}

function ownMotion(popover: HTMLElement) {
  return getComputedStyle(popover).transitionProperty !== native;
}

function settleClosing(event: Event) {
  const popover = popoverOf(event);

  if (!popover || (event as ToggleEvent).newState !== "closed") {
    return;
  }

  const cancel = afterMotion(popover, () => {
    pending.delete(popover);
    delete popover.dataset.closing;
  });

  pending.set(popover, cancel);
}

function popoverOf({ target }: Event) {
  const popover = target instanceof HTMLElement && target.hasAttribute("popover");

  return popover ? (target as HTMLElement) : null;
}

function own(animation: Animation, element: Element) {
  const effect = animation.effect;
  const target = effect instanceof KeyframeEffect ? effect.target : null;

  return target === element && effect?.getComputedTiming().endTime !== Infinity;
}
