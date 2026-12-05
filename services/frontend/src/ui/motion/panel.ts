import { type RefObject, useLayoutEffect } from "react";

import { PanelHeight } from "./height";

type FrameRef = RefObject<HTMLElement | null>;

export function usePanelMotion(
  panel: FrameRef,
  surface: FrameRef,
  open: boolean,
  duration = 190,
  interactive?: RefObject<boolean>,
  nestedMotion?: string,
) {
  useLayoutEffect(() => {
    const frame = panel.current;
    const content = surface.current;

    if (!open || !frame || !content || typeof ResizeObserver !== "function") {
      return;
    }

    const motion = new PanelHeight(frame, content, duration);
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const stop = () => motion.stop();
    const observer = new ResizeObserver(() => {
      const nested = nestedMotion && content.querySelector(nestedMotion);

      motion.resize(!preference.matches && interactive?.current !== false && !nested);
    });

    preference.addEventListener("change", stop);
    observer.observe(content);

    return () => {
      observer.disconnect();
      preference.removeEventListener("change", stop);
      motion.stop();
    };
  }, [open, panel, surface, duration, interactive, nestedMotion]);
}
