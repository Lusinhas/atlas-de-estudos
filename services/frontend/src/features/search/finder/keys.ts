import { type RefObject, useEffect } from "react";

export function useSearchShortcut(input: RefObject<HTMLInputElement | null>) {
  useEffect(() => {
    const dialog = input.current?.closest("dialog");
    const trigger = document.getElementById("atlas-search-trigger");

    function show() {
      if (dialog && !dialog.open) {
        dialog.showModal();
      }
      input.current?.focus();
    }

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
        show();
      }
    }

    const nativeCommands = "commandForElement" in HTMLButtonElement.prototype;
    if (!nativeCommands) {
      trigger?.addEventListener("click", show);
    }

    window.addEventListener("keydown", focus);

    return () => {
      window.removeEventListener("keydown", focus);
      trigger?.removeEventListener("click", show);
    };
  }, [input]);
}

export function nextIndex(current: number, size: number, forward: boolean) {
  if (!size) {
    return -1;
  }

  const offset = forward ? 1 : -1;
  const start = current >= 0 ? current : forward ? -1 : 0;

  return (start + offset + size) % size;
}
