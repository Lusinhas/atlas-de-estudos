import type { Locator } from "@playwright/test";

export const links = [
  ["Explorar aulas", "/aulas"],
  ["Conhecer o Atlas", "/#plataforma"],
] as const;

export function appearance(link: Locator, captureClick = false) {
  return link.evaluate((anchor, capture) => {
    function style() {
      const css = getComputedStyle(anchor);
      const targets = Object.assign(
        {},
        ...anchor
          .getAnimations()
          .map((animation) =>
            (animation.effect as KeyframeEffect).getKeyframes().at(-1),
          ),
      );
      return {
        translate: String(targets.translate ?? css.translate),
        transform: String(targets.transform ?? css.transform),
        shadow: String(targets.boxShadow ?? css.boxShadow).replace(
          /rgba?\([^)]+\)\s*/g,
          "",
        ),
        fill: String(targets.backgroundColor ?? css.backgroundColor),
        properties: css.transitionProperty,
        duration: css.transitionDuration,
        easing: css.transitionTimingFunction,
      };
    }

    if (capture) {
      sessionStorage.removeItem("link-press");
      window.addEventListener(
        "click",
        () => {
          sessionStorage.setItem("link-press", JSON.stringify(style()));
        },
        { once: true },
      );
    }

    return style();
  }, captureClick);
}
