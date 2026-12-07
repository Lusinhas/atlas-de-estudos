import { type RefObject, useEffect } from "react";

export function useSearchShortcut(input: RefObject<HTMLInputElement | null>) {
  useEffect(() => {
    function focus(event: KeyboardEvent) {
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.matches("input,textarea,select") || target.isContentEditable)
      ) {
        return;
      }

      if (
        event.key === "/" ||
        ((event.ctrlKey || event.metaKey) && event.key === "k")
      ) {
        event.preventDefault();
        reveal(input.current);
        input.current?.focus();
      }
    }

    window.addEventListener("keydown", focus);

    return () => window.removeEventListener("keydown", focus);
  }, [input]);
}

function reveal(input: HTMLInputElement | null) {
  const sheet = input?.closest<HTMLElement>("[popover]");

  if (sheet && !sheet.checkVisibility()) {
    sheet.showPopover();
  }
}

export function nextIndex(current: number, size: number, forward: boolean) {
  if (!size) {
    return -1;
  }

  const offset = forward ? 1 : -1;
  const start = current >= 0 ? current : forward ? -1 : 0;

  return (start + offset + size) % size;
}
