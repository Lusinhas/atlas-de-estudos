import { useLayoutEffect, useRef } from "react";

export function useDivider() {
  const facts = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const row = facts.current;
    const measures = row?.querySelector(".lessonMeasures");
    const last = measures?.lastElementChild;
    const link = row?.querySelector<HTMLElement>(".lessonOffline");

    if (!row || !last || !link || typeof ResizeObserver !== "function") {
      return;
    }

    const align = () => {
      const before = last.getBoundingClientRect();
      const after = link.getBoundingClientRect();
      const inline =
        before.width > 0 &&
        after.left >= before.right &&
        before.bottom > after.top &&
        after.bottom > before.top;

      link.toggleAttribute("data-separated", inline);
    };
    const observer = new ResizeObserver(align);

    for (const element of [row, row.firstElementChild, last, link]) {
      if (element) {
        observer.observe(element);
      }
    }

    align();

    return () => observer.disconnect();
  }, []);

  return facts;
}
