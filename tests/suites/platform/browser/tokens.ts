import type { Page } from "@playwright/test";

export async function resolved(page: Page, property: string, value: string) {
  return page.evaluate(
    ([name, token]) => {
      const probe = document.createElement("span");
      probe.style.setProperty(name, token);
      document.body.append(probe);
      const result = getComputedStyle(probe).getPropertyValue(name);
      probe.remove();

      return result;
    },
    [property, value],
  );
}

export function token(page: Page, name: string, property = "color") {
  return resolved(page, property, `var(${name})`);
}
