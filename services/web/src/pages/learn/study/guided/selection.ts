import { useLayoutEffect, useRef, useState } from "react";

import { usePanelMotion } from "@/ui/motion";

export function useLaboratory() {
  const [{ index, last, direction }, setView] = useState({
    index: 0,
    last: -1,
    direction: "next",
  });
  const row = useSelection(index);
  const frame = useRef<HTMLDivElement>(null);
  const surface = useRef<HTMLDivElement>(null);
  const changed = useRef(false);
  usePanelMotion(frame, surface, true, 320, changed);

  function select(next: number) {
    if (next === index) {
      return;
    }

    changed.current = true;
    const animate = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    setView({
      index: next,
      last: animate ? index : -1,
      direction: next < index ? "back" : "next",
    });
  }

  function finish(animation: string) {
    if (animation === "labDepart") {
      setView((view) => (view.index === index ? { ...view, last: -1 } : view));
    }
  }

  return { index, last, direction, row, frame, surface, changed, select, finish };
}

function useSelection(index: number) {
  const row = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const group = row.current;
    const selected = group?.querySelectorAll("button")[index];

    if (!group || !selected) {
      return;
    }

    const update = () => positionIndicator(group, selected);
    update();

    if (typeof ResizeObserver !== "function") {
      return;
    }

    const observer = new ResizeObserver(update);
    observer.observe(group);

    for (const button of group.querySelectorAll("button")) {
      observer.observe(button);
    }

    return () => observer.disconnect();
  }, [index]);

  return row;
}

export function positionIndicator(row: HTMLElement, active: HTMLElement) {
  const bounds = row.getBoundingClientRect();
  const box = active.getBoundingClientRect();

  if (!box.width || !box.height) {
    return;
  }

  row.style.setProperty("--lab-x", `${box.x - bounds.x}px`);
  row.style.setProperty("--lab-y", `${box.top - bounds.y}px`);
  row.style.setProperty("--lab-width", `${box.width}px`);
  row.style.setProperty("--lab-height", `${box.height}px`);
  row.dataset.ready = "";
}
