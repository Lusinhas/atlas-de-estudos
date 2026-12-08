import { useLayoutEffect, useRef } from "react";
import type { Mode } from "~/features/reading/modes";

export function useInk(mode: Mode) {
  const list = useRef<HTMLOListElement>(null);

  useLayoutEffect(() => {
    const rail = list.current;
    const step = rail?.querySelector<HTMLElement>(`:scope > [data-mode="${mode}"]`);

    if (!rail || !step) {
      return;
    }

    const measure = () => paint(rail, step);
    const observer = new ResizeObserver(measure);

    measure();
    observer.observe(rail);

    for (const item of rail.children) {
      observer.observe(item);
    }

    return () => observer.disconnect();
  }, [mode]);

  return list;
}

function paint(rail: HTMLElement, step: HTMLElement) {
  const values = {
    "--ink-x": step.offsetLeft,
    "--ink-y": step.offsetTop,
    "--ink-w": step.offsetWidth,
    "--ink-h": step.offsetHeight,
  };

  for (const [name, value] of Object.entries(values)) {
    rail.style.setProperty(name, `${value}px`);
  }

  if (!rail.dataset.ink) {
    rail.dataset.ink = "placed";
    requestAnimationFrame(() => {
      rail.dataset.ink = "ready";
    });
  }
}
