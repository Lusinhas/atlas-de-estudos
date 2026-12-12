import type { Locator } from "@playwright/test";

export function search(nav: Locator) {
  return nav.locator(".settings-find").evaluate((label) => {
    const input = label.querySelector("input") as HTMLInputElement;
    const box = input.getBoundingClientRect();
    const glass = label.querySelector(".icon")?.getBoundingClientRect();
    const style = getComputedStyle(input);
    const inset =
      Number.parseFloat(style.borderLeftWidth) + Number.parseFloat(style.paddingLeft);

    return {
      left: box.left,
      right: box.right,
      height: box.height,
      text: box.left + inset,
      glass: glass ? glass.left + glass.width / 2 : 0,
      border: style.borderTopColor,
    };
  });
}

export function line(row: Locator) {
  return row.evaluate((link) => {
    const box = link.getBoundingClientRect();
    const label = link.querySelector(".side-label")?.getBoundingClientRect();
    const icon = link.querySelector(".icon")?.getBoundingClientRect();

    return {
      left: box.left,
      right: box.right,
      label: label?.left ?? 0,
      icon: icon ? icon.left + icon.width / 2 : 0,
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
