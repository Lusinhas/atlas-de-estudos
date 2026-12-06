import type { Locator, Page } from "@playwright/test";

export const knownFooter =
  'main + footer.footer:has(.footerBar > nav.footerLinks[aria-label="Rodapé"])';

export async function legacyFooter(reference: Page, candidate: Page) {
  if (new URL(reference.url()).pathname !== new URL(candidate.url()).pathname) {
    return;
  }

  const footer = reference.locator(knownFooter);
  if ((await footer.count()) !== 1 || !(await footer.isVisible())) {
    return;
  }

  const absent = await candidate.evaluate(
    () =>
      ![...document.querySelectorAll('footer, [role="contentinfo"]')].some(
        (node) =>
          node.classList.contains("footer") ||
          !!node.querySelector('nav[aria-label="Rodapé"]') ||
          !node.closest("main, article, section, aside"),
      ),
  );
  if (!absent) {
    return;
  }

  const afterMain = await footer.evaluate((element) => {
    const main = element.previousElementSibling;
    return main ? Math.floor(main.getBoundingClientRect().bottom + scrollY) : null;
  });
  return afterMain === null ? undefined : { footer, afterMain };
}

export async function withReferenceStyle<T>(
  target: Locator,
  property: string,
  value: string,
  compare: () => Promise<T>,
) {
  const node = await target.elementHandle();
  const saved = await node.evaluate(
    (element: HTMLElement, setting) => {
      const position = { x: scrollX, y: scrollY };
      const original = element.getAttribute("style");
      const previous = element.style.getPropertyValue(setting.property);
      const priority = element.style.getPropertyPriority(setting.property);
      element.style.setProperty(setting.property, setting.value, "important");
      return {
        position,
        original,
        previous,
        setting,
        priority,
        changed: element.getAttribute("style"),
      };
    },
    { property, value },
  );

  let unchanged = false;
  let result: T;
  try {
    result = await compare();
  } finally {
    try {
      unchanged = await node.evaluate((element: HTMLElement, state) => {
        const exact = element.getAttribute("style") === state.changed;
        if (exact) {
          if (state.original === null) {
            element.removeAttribute("style");
          } else {
            element.setAttribute("style", state.original);
          }
        } else if (
          element.style.getPropertyValue(state.setting.property) ===
            state.setting.value &&
          element.style.getPropertyPriority(state.setting.property) === "important"
        ) {
          element.style.setProperty(
            state.setting.property,
            state.previous,
            state.priority,
          );
        }

        window.scrollTo({
          left: state.position.x,
          top: state.position.y,
          behavior: "instant",
        });
        return exact && element.isConnected;
      }, saved);
    } finally {
      await node.dispose();
    }
  }

  return unchanged ? result : undefined;
}
