import type { Locator, Page } from "@playwright/test";

export async function observeInstitutions(page: Page, group: Locator, legacy: boolean) {
  const filter = new URL(page.url()).searchParams
    .getAll("instituicoes")
    .flatMap((value) => value.split(","))
    .map((value) => value.trim())
    .filter(Boolean)
    .sort();
  const content = await group.evaluate((section, former) => {
    const visible = (element: Element) =>
      !!element.getClientRects().length && element.checkVisibility();
    const box = (element: Element) => {
      const { x, y, width, height } = element.getBoundingClientRect();
      return { x, y, width, height };
    };
    const title = section.querySelector(former ? "h2" : "legend");
    const controls = section.querySelectorAll(
      former ? "a[href]" : "label:has(input[type=checkbox])",
    );
    const options = [...controls].filter(visible).map((node) => {
      const input = node.querySelector("input");
      return {
        name: node.textContent?.normalize("NFC").replace(/\s+/g, " ").trim() ?? "",
        checked: former
          ? node.getAttribute("aria-current") === "true"
          : !!input?.checked,
        value: node instanceof HTMLAnchorElement ? node.href : (input?.value ?? ""),
        field: input?.name,
        box: box(node),
      };
    });
    const reset = [...section.querySelectorAll("a")].filter(
      (link) => visible(link) && link.textContent?.trim() === "Todas",
    );
    return {
      area: box(section),
      title: title?.textContent?.trim() ?? "",
      titleBox: title && visible(title) ? box(title) : null,
      options,
      reset: former
        ? undefined
        : {
            count: reset.length,
            current: reset[0]?.getAttribute("aria-current") === "true",
            href: reset[0]?.href,
          },
    };
  }, legacy);

  const selected = content.options
    .filter(({ checked }) => checked)
    .map(({ name }) => name)
    .sort();
  return { ...content, selected, filter };
}
