import { useEffect, useRef } from "react";
import { motionDuration, motionEasing } from "./tokens";

const id = "atlas-focus";

export function snapFocus() {
  document.addEventListener("focusin", ({ target }) => {
    if (!(target instanceof HTMLElement) || !target.matches(":focus-visible")) {
      return;
    }

    const duration = motionDuration("--duration-quick", 120);

    if (duration <= 0 || getComputedStyle(target).outlineStyle === "none") {
      return;
    }

    target.animate([{ outlineWidth: "4px" }, { outlineWidth: "2px" }], {
      id,
      duration,
      easing: motionEasing("--ease-out", "ease-out"),
    });
  });
}

export function useFocusAfterResize() {
  const summary = useRef<HTMLElement>(null);

  useEffect(() => {
    const node = summary.current;
    const parent = node?.parentElement;

    if (!node || !parent) {
      return;
    }

    node.focus({ preventScroll: true });
    const changes = parent
      .getAnimations({ subtree: true })
      .filter(
        (motion) =>
          motion.id === "atlas-size" ||
          ("transitionProperty" in motion && motion.transitionProperty === "height"),
      );

    void Promise.allSettled(changes.map((item) => item.finished)).then(() => {
      if (node === document.activeElement) {
        node.scrollIntoView({ block: "center" });
      }
    });
  }, []);

  return summary;
}
