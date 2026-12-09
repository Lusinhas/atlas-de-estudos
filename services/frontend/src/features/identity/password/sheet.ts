import { type RefObject, useLayoutEffect } from "react";

export function useRuleRoom(
  field: RefObject<HTMLInputElement | null>,
  active: boolean,
) {
  useLayoutEffect(() => {
    const reveal = field.current
      ?.closest(".field")
      ?.querySelector<HTMLElement>(".secret-reveal");
    const rule = reveal?.querySelector<HTMLElement>(".secret-rule");

    if (!active || !reveal || !rule) {
      return;
    }

    const measure = () => {
      reveal.style.setProperty("--rule-room", `${ruleHeight(reveal, rule)}px`);
    };
    const watcher = new ResizeObserver(measure);

    measure();
    watcher.observe(rule);

    return () => {
      watcher.disconnect();
      reveal.style.removeProperty("--rule-room");
    };
  }, [field, active]);
}

function ruleHeight(reveal: HTMLElement, rule: HTMLElement) {
  const wrapper = reveal.firstElementChild;
  const { marginTop, marginBottom } = getComputedStyle(rule);
  const margins = parseFloat(marginTop) + parseFloat(marginBottom);
  const own = Math.ceil(rule.getBoundingClientRect().height + margins);

  return Math.max(own, wrapper?.scrollHeight ?? 0);
}
