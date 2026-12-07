import { useLayoutEffect, useRef } from "react";
import { motionDuration, motionEasing } from "./tokens";

const animationId = "toggle-width";

export function useToggleWidth(active: boolean) {
  const control = useRef<HTMLButtonElement>(null);
  const pending = useRef<{ width: number; active: boolean } | undefined>(undefined);

  useLayoutEffect(() => {
    const button = control.current;
    const change = pending.current;
    pending.current = undefined;
    if (
      !button ||
      !change ||
      change.active !== active ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const from = change.width;
    const to = button.getBoundingClientRect().width;
    if (from !== to) {
      button.animate([{ width: `${from}px` }, { width: `${to}px` }], {
        id: animationId,
        duration: motionDuration("--duration-slow", 260),
        easing: motionEasing("--ease-in-out", "ease-in-out"),
        fill: "backwards",
      });
    }
  }, [active]);

  function prepare() {
    const button = control.current;
    if (!button) {
      return;
    }

    pending.current = { width: button.getBoundingClientRect().width, active: !active };
    for (const animation of button.getAnimations()) {
      if (animation.id === animationId) {
        animation.cancel();
      }
    }
  }

  return {
    control,
    prepare,
    reset: () => {
      pending.current = undefined;
    },
  };
}
