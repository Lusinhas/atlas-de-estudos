import type { Locator } from "@playwright/test";
import type { Pointer } from "./geometry";

export function recordPointer(control: Locator) {
  return control.evaluateHandle((element) => {
    const point = { x: Number.NaN, y: Number.NaN, scroll: Number.NaN };
    element.addEventListener(
      "pointerdown",
      (event) => {
        const mouse = event as PointerEvent;
        point.x = mouse.clientX;
        point.y = mouse.clientY;
        point.scroll = scrollY;
      },
      { once: true },
    );

    return point;
  });
}

export function closedPanel(control: Locator, pointer: Pointer) {
  return control.evaluate((element, start) => {
    const box = element.getBoundingClientRect();
    const footer = document
      .querySelector("body > footer, #atlas > footer, [role=contentinfo]")
      ?.getBoundingClientRect();
    const main = document.querySelector("main")?.getBoundingClientRect();
    const visible = [...document.querySelectorAll("summary")].filter((summary) =>
      summary.checkVisibility(),
    );
    const style = getComputedStyle(element);
    const properties = style.transitionProperty.split(",").map((item) => item.trim());
    const channel = properties.indexOf("background-color");
    const value = (list: string) => {
      const items = list.split(/,(?![^()]*\))/).map((item) => item.trim());

      return items[channel % items.length];
    };

    return {
      pointer: start,
      viewport: innerHeight,
      document: document.documentElement.scrollHeight,
      mainEnd: (main?.bottom ?? Number.NaN) + scrollY,
      footer: footer
        ? { top: footer.top + scrollY, bottom: footer.bottom + scrollY }
        : null,
      scroll: scrollY,
      box: { x: box.x, y: box.y + scrollY, width: box.width, height: box.height },
      onlySummary: visible.length === 1 && visible[0] === element,
      open: element.closest("details")?.open ?? true,
      hovered: element.matches(":hover"),
      underPointer: element.contains(document.elementFromPoint(start.x, start.y)),
      color: style.backgroundColor,
      transition:
        channel < 0
          ? ""
          : [
              value(style.transitionDuration),
              value(style.transitionDelay),
              value(style.transitionTimingFunction),
            ].join(" "),
    };
  }, pointer);
}
