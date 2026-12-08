import { useEffect, useRef } from "react";

const stops = "a[href], button:not(:disabled), textarea:not(:disabled)";

export function usePanelFocus() {
  const panel = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const element = panel.current;
    const toggle = (event: Event) => {
      const open = (event as ToggleEvent).newState === "open";
      const active = document.activeElement;

      if (open) {
        element?.querySelector<HTMLElement>("textarea, .st-notes-foot a")?.focus();
      } else if (!active || active === document.body || element?.contains(active)) {
        trigger.current?.focus();
      }
    };
    const keep = (event: KeyboardEvent) => element && loop(element, event);

    element?.addEventListener("toggle", toggle);
    element?.addEventListener("keydown", keep);

    return () => {
      element?.removeEventListener("toggle", toggle);
      element?.removeEventListener("keydown", keep);
    };
  }, []);

  return { panel, trigger };
}

function loop(panel: HTMLElement, event: KeyboardEvent) {
  if (event.key !== "Tab") {
    return;
  }

  const items = [...panel.querySelectorAll<HTMLElement>(stops)];
  const first = items[0];
  const last = items.at(-1);
  const edge = event.shiftKey ? first : last;

  if (edge && document.activeElement === edge) {
    event.preventDefault();
    (event.shiftKey ? last : first)?.focus();
  }
}
