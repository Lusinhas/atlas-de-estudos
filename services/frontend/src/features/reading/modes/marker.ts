import { useLayoutEffect, useRef } from "react";
import type { Mode } from "./options";

export function useInk(mode: Mode) {
  const list = useRef<HTMLOListElement>(null);

  useLayoutEffect(() => {
    const rail = list.current;
    const step = rail?.querySelector<HTMLElement>(`a[data-mode="${mode}"]`);

    if (!rail || !step) {
      return;
    }

    const measure = () => paint(rail, step);
    const observer = new ResizeObserver(measure);

    measure();
    observer.observe(rail);

    for (const link of rail.querySelectorAll("a")) {
      observer.observe(link);
    }

    return () => observer.disconnect();
  }, [mode]);

  return list;
}

function paint(rail: HTMLElement, step: HTMLElement) {
  const bounds = rail.getBoundingClientRect();
  const item = step.getBoundingClientRect();
  const values = {
    "--ink-x": item.left - bounds.left - rail.clientLeft,
    "--ink-y": item.top - bounds.top - rail.clientTop,
    "--ink-w": item.width,
    "--ink-h": item.height,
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
