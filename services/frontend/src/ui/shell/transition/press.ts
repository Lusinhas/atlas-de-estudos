import { useEffect } from "react";

const actions = [
  ".button",
  ".chip",
  "[data-relief]",
  "[data-tab]",
  ".sequenceCourse",
  ".studyControl",
  "[data-press-group]",
].join(",");

export function usePress() {
  useEffect(() => {
    let active: HTMLElement | undefined;
    let timer: number | undefined;

    function clear() {
      window.clearTimeout(timer);
      active?.removeAttribute("data-press");
      active = undefined;
    }

    function press(event: MouseEvent) {
      if (
        event.button ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey
      ) {
        return;
      }

      const target = event.target instanceof Element ? event.target : null;
      const item = target?.closest<HTMLElement>(actions);

      if (!item || item.matches(":disabled,[aria-disabled=true]")) {
        return;
      }

      clear();
      active = item.hasAttribute("data-press-group")
        ? (item.querySelector<HTMLElement>("[data-relief]") ?? item)
        : item;
      active.dataset.press = "";
      timer = window.setTimeout(clear, 145);
    }

    document.addEventListener("click", press, true);

    return () => {
      document.removeEventListener("click", press, true);
      clear();
    };
  }, []);
}
