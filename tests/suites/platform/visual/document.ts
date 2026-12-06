import type { Page } from "@playwright/test";

export async function documentSnapshot(page: Page) {
  const document = await page.evaluate(() => {
    const properties = [
      "display",
      "position",
      "color",
      "background",
      "font",
      "font-family",
      "font-weight",
      "line-height",
      "letter-spacing",
      "text-align",
      "white-space",
      "padding",
      "margin",
      "border",
      "border-radius",
      "box-shadow",
      "outline",
      "outline-offset",
      "opacity",
      "overflow",
      "visibility",
      "transform",
      "translate",
      "scale",
      "clip-path",
      "filter",
      "gap",
      "align-items",
      "justify-content",
      "grid-template-columns",
      "grid-template-rows",
      "object-fit",
      "fill",
      "stroke",
      "animation",
      "transition",
    ];

    const readStyle = (style: CSSStyleDeclaration) =>
      properties.map((property) => style.getPropertyValue(property));

    const number = (value: number) => Math.round(value * 10) / 10;
    const attributes = [
      "role",
      "aria-label",
      "aria-hidden",
      "aria-current",
      "aria-expanded",
      "href",
      "alt",
      "title",
      "disabled",
      "open",
      "type",
      "name",
      "placeholder",
      "src",
      "viewBox",
      "d",
    ];
    const normalize = (value: string) => value.trim().normalize("NFC");
    const nodes = [...window.document.body.querySelectorAll("*")].flatMap((element) => {
      const style = getComputedStyle(element);

      if (!element.getClientRects().length || style.visibility === "hidden") {
        return [];
      }

      const { x, y, width, height } = element.getBoundingClientRect();

      return [
        {
          tag: element.localName,
          parent: element.parentElement?.localName,
          attributes: Object.fromEntries(
            attributes.flatMap((name) => {
              const value = element.getAttribute(name);
              return value === null ? [] : [[name, value]];
            }),
          ),
          text: [...element.childNodes]
            .filter((node) => node.nodeType === Node.TEXT_NODE)
            .map((node) => normalize(node.textContent ?? ""))
            .filter(Boolean),
          box: [x + scrollX, y + scrollY, width, height].map(number),
          style: readStyle(style),
          pseudo: ["::before", "::after", "::marker", "::details-content"].flatMap(
            (pseudo) => {
              const computed = getComputedStyle(element, pseudo);
              const generated =
                computed.content !== "none" && computed.content !== "normal";
              const meaningful =
                pseudo === "::details-content" && element.matches("details");

              return generated || meaningful
                ? [{ pseudo, content: computed.content, style: readStyle(computed) }]
                : [];
            },
          ),
          checked: element instanceof HTMLInputElement ? element.checked : undefined,
        },
      ];
    });

    return {
      title: window.document.title,
      pageWidth: window.document.documentElement.scrollWidth,
      viewportWidth: innerWidth,
      focus: window.document.activeElement?.localName,
      links: [
        ...new Set(
          [...window.document.querySelectorAll<HTMLAnchorElement>("a[href]")].flatMap(
            (link) => {
              const url = new URL(link.href);
              return url.origin === location.origin &&
                !link.download &&
                !url.hash &&
                !url.pathname.startsWith("/api/") &&
                !/\.[^/]+$/.test(url.pathname)
                ? [url.pathname + url.search]
                : [];
            },
          ),
        ),
      ].sort(),
      missingImages: [...window.document.images].flatMap((image) =>
        image.complete && image.naturalWidth === 0
          ? [new URL(image.currentSrc || image.src, location.href).pathname]
          : [],
      ),
      properties,
      nodes,
    };
  });

  return { ...document, accessibility: await page.locator("body").ariaSnapshot() };
}
