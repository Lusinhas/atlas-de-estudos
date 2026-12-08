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
