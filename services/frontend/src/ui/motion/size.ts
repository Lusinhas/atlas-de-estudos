import { useLayoutEffect, useRef } from "react";
import { motionDuration, motionEasing } from "~/ui/interaction/tokens";

const id = "atlas-size";
const content = Symbol("content");

export function animateSize(element: HTMLElement, change: () => void) {
  const from = element.offsetHeight;

  change();
  resize(element, from);
}

export function useContentSize<T extends HTMLElement>() {
  return useAnimatedSize<T>(content);
}

export function useAnimatedSize<T extends HTMLElement>(key: unknown) {
  const ref = useRef<T>(null);
  const last = useRef<number | undefined>(undefined);

  useLayoutEffect(() => {
    const element = ref.current;

    if (!element) {
      last.current = undefined;
      return;
    }

    const update = () => {
      last.current =
        last.current === undefined || key === undefined
          ? element.offsetHeight
          : resize(element, last.current);
    };

    update();

    const observer = new ResizeObserver(() => {
      if (!sizing(element)) {
        last.current = element.offsetHeight;
      }
    });
    observer.observe(element, { box: "border-box" });

    const changes = key === content ? new MutationObserver(update) : null;
    changes?.observe(element, { childList: true, characterData: true, subtree: true });

    return () => {
      changes?.disconnect();
      observer.disconnect();
    };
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
  const start = running ? element.offsetHeight : from;

  running?.cancel();

  const end = element.offsetHeight;

  if (reducedMotion() || end === start) {
    return end;
  }

  const large = Math.abs(end - start) >= 64;
  element.animate(
    [
      { height: `${start}px`, overflow: "clip" },
      { height: `${end}px`, overflow: "clip" },
    ],
    {
      id,
      duration: large
        ? motionDuration("--duration-slow", 260)
        : motionDuration("--duration-base", 180),
      easing: motionEasing("--ease-snap", "ease-out"),
    },
  );

  return end;
}

function sizing(element: HTMLElement) {
  return element.getAnimations().find((animation) => animation.id === id);
}
