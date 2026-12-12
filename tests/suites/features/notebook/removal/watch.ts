import type { Locator } from "@playwright/test";

export function settled(dialog: Locator) {
  return dialog.evaluate(async (node) => {
    const opening = node.getAnimations({ subtree: true }).filter((animation) => {
      const effect = animation.effect;

      return effect instanceof KeyframeEffect && effect.target === node;
    });

    await Promise.allSettled(opening.map((animation) => animation.finished));
  });
}

export function watch(target: Locator, attribute: string) {
  return target.evaluateHandle((node, name) => {
    const seen: string[] = [];
    const observer = new MutationObserver(() => {
      const value = node.getAttribute(name);

      if (value !== null) {
        seen.push(value);
      }
    });

    observer.observe(node, { attributes: true, attributeFilter: [name] });

    return seen;
  }, attribute);
}
