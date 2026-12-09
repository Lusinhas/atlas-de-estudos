import type { Locator } from "@playwright/test";

export function search(nav: Locator) {
  return nav.locator(".settings-find").evaluate((label) => {
    const input = label.querySelector("input") as HTMLInputElement;
    const box = input.getBoundingClientRect();
    const style = getComputedStyle(input);
    const inset =
      Number.parseFloat(style.borderLeftWidth) + Number.parseFloat(style.paddingLeft);

    return {
      left: box.left,
      right: box.right,
      height: box.height,
      text: box.left + inset,
      border: style.borderTopColor,
    };
  });
}

export function heading(nav: Locator) {
  return nav
    .locator(".settings-group > .menu-label")
    .first()
    .evaluate((label) => {
      const style = getComputedStyle(label);

      return label.getBoundingClientRect().left + Number.parseFloat(style.paddingLeft);
    });
}

export function line(row: Locator) {
  return row.evaluate((link) => {
    const box = link.getBoundingClientRect();
    const label = link.querySelector(".side-label")?.getBoundingClientRect();

    return {
      left: box.left,
      right: box.right,
      label: label?.left ?? 0,
    };
  });
}

export function pills(nav: Locator) {
  return nav.locator(".settings-groups .side-link").evaluateAll((links) => {
    const boxes = links.map((link) => {
      const box = (link.querySelector(".tab-mark") ?? link).getBoundingClientRect();

      return `${box.left} ${box.right} ${box.height}`;
    });

    return [...new Set(boxes)];
  });
}

export function clipped(nav: Locator) {
  return nav
    .locator(".settings-groups .side-label")
    .evaluateAll((labels) =>
      labels
        .filter((label) => label.scrollWidth > label.clientWidth)
        .map((label) => label.textContent),
    );
}
