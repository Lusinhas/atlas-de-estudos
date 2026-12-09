import { expect, type Page } from "@playwright/test";

export async function pressTwice(page: Page, key: string) {
  const times = await page.evaluateHandle((name) => {
    const list: boolean[] = [];
    window.addEventListener(
      "keydown",
      (event) => {
        if (event.key === name) {
          list.push(document.querySelector("dialog") !== null);
        }
      },
      { capture: true },
    );

    return list;
  }, key);
  const held = await holdExit(page);

  await page.keyboard.press(key);
  await page.keyboard.press(key);
  const resumed = await held.evaluate((list) => {
    for (const animation of list) {
      animation.play();
    }

    return list.length;
  });

  expect(resumed).toBeGreaterThan(0);

  return times.jsonValue();
}

export function holdExit(page: Page) {
  return page.evaluateHandle(() => {
    const held: Animation[] = [];
    const observer = new MutationObserver(() => {
      const dialog = document.querySelector<HTMLElement>("dialog[data-closing]");

      if (!dialog) {
        return;
      }

      observer.disconnect();

      for (const animation of dialog.getAnimations({ subtree: true })) {
        const effect = animation.effect;

        if (effect instanceof KeyframeEffect && effect.target === dialog) {
          animation.pause();
          held.push(animation);
        }
      }
    });

    observer.observe(document.documentElement, {
      subtree: true,
      attributes: true,
      attributeFilter: ["data-closing"],
    });

    return held;
  });
}
