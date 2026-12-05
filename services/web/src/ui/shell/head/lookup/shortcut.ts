import { type RefObject, useEffect } from "react";

export function useSearchShortcut(input: RefObject<HTMLInputElement | null>) {
  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      const target = event.target;

      if (
        event.key === "/" &&
        !event.ctrlKey &&
        !event.metaKey &&
        !event.altKey &&
        !(
          target instanceof Element &&
          target.closest("input, textarea, select, [contenteditable]")
        )
      ) {
        event.preventDefault();
        input.current?.focus();
      }
    }

    document.addEventListener("keydown", shortcut);

    return () => document.removeEventListener("keydown", shortcut);
  }, [input]);
}

export function nextMatch(active: number, count: number, direction: number) {
  if (active < 0) {
    return direction > 0 ? 0 : count - 1;
  }

  return (active + direction + count) % count;
}
