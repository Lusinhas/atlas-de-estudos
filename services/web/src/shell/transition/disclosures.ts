import { type RefObject, useEffect } from "react";
import { measureLabel } from "@/ui/motion/label";

import { animateFold } from "./fold";

export function useDisclosures(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const container = root.current;

    if (!container || typeof Element.prototype.animate !== "function") {
      return;
    }

    const running = new Map<HTMLDetailsElement, ReturnType<typeof animateFold>>();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

    function activate(event: MouseEvent) {
      if (
        event.defaultPrevented ||
        reduce.matches ||
        !(event.target instanceof Element)
      ) {
        return;
      }

      const summary = event.target.closest("summary");
      const panel = summary?.parentElement;
      const body = summary?.nextElementSibling;

      if (
        !summary ||
        !(panel instanceof HTMLDetailsElement) ||
        !(body instanceof HTMLElement) ||
        !body.classList.contains("foldBody")
      ) {
        return;
      }

      if (
        event.target.closest("a,button,input") ||
        summary.closest(".exampleFrame[data-resizing]")
      ) {
        return;
      }

      event.preventDefault();

      const resizeLabel = measureLabel(summary);
      const motion = animateFold(panel, body, running.get(panel), () =>
        running.delete(panel),
      );
      running.set(panel, motion);
      resizeLabel?.();
    }

    container.addEventListener("click", activate);

    return () => {
      container.removeEventListener("click", activate);

      for (const [panel, motion] of running) {
        motion.animation.cancel();
        delete panel.dataset.folding;
        panel.open = motion.opening;
        motion.body.style.removeProperty("overflow");
      }
    };
  }, [root]);
}
