import { useLayoutEffect, useRef } from "react";
import { motionDuration, motionEasing } from "~/ui/interaction/tokens";

const id = "atlas-size";

export function animateSize(element: HTMLElement, change: () => void) {
  const from = element.getBoundingClientRect().height;

  change();
  resize(element, from);
}

export function useAnimatedSize<T extends HTMLElement>(key: unknown) {
  const ref = useRef<T>(null);
  const last = useRef<number | undefined>(undefined);

  useLayoutEffect(() => {
    const element = ref.current;

    if (!element) {
      return;
    }

    const observer = new ResizeObserver(() => {
      if (!sizing(element)) {
        last.current = element.getBoundingClientRect().height;
      }
    });

    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    const element = ref.current;

    if (!element) {
      return;
    }

    if (last.current !== undefined && key !== undefined) {
      resize(element, last.current);
    }

    last.current = natural(element);
  }, [key]);

  return ref;
}

export function reducedMotion() {
  return (
    matchMedia("(prefers-reduced-motion: reduce)").matches ||
    document.documentElement.dataset.motion === "paused"
  );
}

function resize(element: HTMLElement, from: number) {
  const running = sizing(element);
  const start = running ? element.getBoundingClientRect().height : from;

  running?.cancel();

  const end = element.getBoundingClientRect().height;

  if (reducedMotion() || Math.abs(end - start) < 1) {
    return;
  }

  element.animate(
    [
      { height: `${start}px`, overflow: "clip" },
      { height: `${end}px`, overflow: "clip" },
    ],
    {
      id,
      duration: motionDuration("--duration-base", 180),
      easing: motionEasing("--ease-snap", "ease-out"),
    },
  );
}

function natural(element: HTMLElement) {
  const running = sizing(element);
  const effect = running?.effect;
  const end = effect instanceof KeyframeEffect ? effect.getKeyframes().at(-1) : null;

  return typeof end?.height === "string"
    ? Number.parseFloat(end.height)
    : element.getBoundingClientRect().height;
}

function sizing(element: HTMLElement) {
  return element.getAnimations().find((animation) => animation.id === id);
}
