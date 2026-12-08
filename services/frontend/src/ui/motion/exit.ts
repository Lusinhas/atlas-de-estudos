import { useEffect, useRef, useState } from "react";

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

function own(animation: Animation, element: Element) {
  const effect = animation.effect;
  const target = effect instanceof KeyframeEffect ? effect.target : null;

  return target === element && effect?.getComputedTiming().endTime !== Infinity;
}
