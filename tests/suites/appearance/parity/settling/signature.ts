export async function signature() {
  await new Promise<void>((done) =>
    requestAnimationFrame(() => requestAnimationFrame(() => done())),
  );
  const visible = [
    [...document.body.querySelectorAll("*")].flatMap((node) => {
      if (!node.checkVisibility({ opacityProperty: true, visibilityProperty: true })) {
        return [];
      }

      const css = getComputedStyle(node);
      return [
        [
          node.localName,
          [...node.childNodes]
            .filter((child) => child.nodeType === Node.TEXT_NODE)
            .map((child) => child.textContent?.trim())
            .join(" "),
          [
            "data-state",
            "src",
            "href",
            "alt",
            "d",
            "points",
            "aria-live",
            "aria-hidden",
            "aria-valuenow",
            "aria-pressed",
          ].map(
            (name) => node.getAttribute(name)?.replaceAll(location.origin, "") ?? "",
          ),
          node.hasAttribute("open"),
          css.color,
          css.backgroundColor,
          css.backgroundImage.replaceAll(location.origin, ""),
          css.border,
          css.transform,
          css.display,
          css.visibility,
          css.pointerEvents,
          css.clipPath,
          node.matches(":focus-visible"),
          css.gridTemplateRows,
          css.width,
          css.height,
        ],
      ];
    }),
    [...document.querySelectorAll("select")].map((field) =>
      [...field.options].map((option) => [
        option.label,
        option.value,
        option.selected,
        option.disabled,
      ]),
    ),
    [
      ...document.querySelectorAll<HTMLInputElement>(
        'input:is([type="text"],[type="search"],[type="number"],[type="range"]), textarea',
      ),
    ].map((input) => input.value),
  ];
  const bytes = new TextEncoder().encode(JSON.stringify(visible));
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(hash), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
}
