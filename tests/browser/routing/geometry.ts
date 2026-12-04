import type { Page } from "@playwright/test";

export function headerGeometry(page: Page) {
  return page.getByRole("banner").evaluate(async (header) => {
    await new Promise(requestAnimationFrame);
    const changes = header.getAnimations({ subtree: true });
    await Promise.all(changes.map((change) => change.finished.catch(() => {})));

    function node(selector: string, parent: Element = header) {
      const found = parent.querySelector(selector);

      if (!found) {
        throw new Error(selector);
      }

      return found;
    }

    const rect = (el: Element) => el.getBoundingClientRect();
    const middle = (el: Element) => (rect(el).top + rect(el).bottom) / 2;
    const menu = node("nav");
    const active = node('[aria-current="page"]', menu);
    const depthOf = (el: Element) =>
      Number.parseFloat(
        getComputedStyle(el).boxShadow.match(/-?[\d.]+px/g)?.[1] ?? "0",
      );
    const depth = depthOf(active);
    const border = getComputedStyle(menu);
    const top = rect(menu).top + Number.parseFloat(border.borderTopWidth);
    const bottom = rect(menu).bottom - Number.parseFloat(border.borderBottomWidth);
    const tabs = [...menu.querySelectorAll("a")].map((link) => ({
      face: middle(link),
      depth: depthOf(link),
      icon: middle(node("svg", link)),
      text: middle(node(".tabLabel", link)),
    }));
    const search = node("form");
    const brand = node(".top .brand");
    const utility = node(".utilities a");
    const last = node(".utilities a:last-child");

    return {
      tabs,
      depth,
      face: rect(active).height,
      spaceAbove: rect(active).top - top,
      spaceBelow: bottom - rect(active).bottom - depth,
      selected: middle(active) + depth / 2,
      band: middle(menu),
      field: middle(search),
      magnifier: middle(node("button", search)),
      actions: [middle(utility), middle(last)],
      heights: [search, utility, last].map((item) => rect(item).height),
      gaps: [
        rect(search).left - rect(brand).right,
        rect(utility).left - rect(search).right,
      ] as const,
    };
  });
}
