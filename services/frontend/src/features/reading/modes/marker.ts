import { useLayoutEffect, useRef } from "react";
import type { Mode } from "./options";

export function useMarker(mode: Mode) {
  const rail = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const container = rail.current;
    const tab = container?.querySelector<HTMLElement>(`a[data-mode="${mode}"]`);

    if (!container || !tab) {
      return;
    }

    const measure = () => paint(container, tab);

    measure();
    center(container.parentElement, tab);

    const observer = new ResizeObserver(measure);
    observer.observe(container);
    for (const anchor of container.querySelectorAll("a")) {
      observer.observe(anchor);
    }

    return () => observer.disconnect();
  }, [mode]);

  return rail;
}

function paint(container: HTMLElement, tab: HTMLElement) {
  const bounds = container.getBoundingClientRect();
  const item = tab.getBoundingClientRect();
  const edges = [
    item.top - bounds.top,
    bounds.right - item.right,
    bounds.bottom - item.bottom,
    item.left - bounds.left,
  ].map((offset) => `${offset}px`);

  container.style.setProperty(
    "--mode-clip",
    `inset(${edges.join(" ")} round var(--radius-m))`,
  );
}

function center(track: HTMLElement | null, tab: HTMLElement) {
  if (!track || track.scrollWidth <= track.clientWidth) {
    return;
  }

  const left = tab.offsetLeft - (track.clientWidth - tab.offsetWidth) / 2;
  const smooth = matchMedia("(prefers-reduced-motion: no-preference)").matches;

  track.scrollTo({ left, behavior: smooth ? "smooth" : "instant" });
}
