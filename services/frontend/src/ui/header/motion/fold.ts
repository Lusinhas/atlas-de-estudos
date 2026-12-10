import { reducedMotion } from "~/ui/motion";
import {
  crossDocument,
  painted,
  rememberDeparture,
  takeDeparture,
} from "~/ui/navigation";

const key = "atlas:side-groups";
const moving = ".side-sub-wrap, .side-sub-inner, .side-more > .icon";

export function foldSide() {
  const rail = document.querySelector<HTMLElement>(".sections-rail");
  const groups = [...(rail?.querySelectorAll<HTMLElement>(".side-group") ?? [])];

  if (!rail || !groups.length) {
    return;
  }

  unfold(rail, groups);
  window.navigation?.addEventListener("navigate", (event) => {
    if (crossDocument(event) && !event.defaultPrevented) {
      const { pathname } = new URL(event.destination.url);

      rememberDeparture(key, opened(groups), pathname);
    }
  });
}

function unfold(rail: HTMLElement, groups: HTMLElement[]) {
  const before = takeDeparture(key, location.pathname)?.from;
  const after = opened(groups);

  if (!Array.isArray(before) || same(before, after) || !pristine(rail)) {
    return;
  }

  instantly(rail, () => show(groups, before));
  show(groups, after);
}

function instantly(rail: HTMLElement, change: () => void) {
  const parts = [...rail.querySelectorAll<HTMLElement>(moving)];

  for (const part of parts) {
    part.style.transition = "none";
  }

  change();
  rail.getBoundingClientRect();

  for (const part of parts) {
    part.style.removeProperty("transition");
  }
}

function pristine(rail: HTMLElement) {
  return !painted() && !reducedMotion() && rail.checkVisibility();
}

function opened(groups: HTMLElement[]) {
  return groups.filter(shown).map(section);
}

function shown(group: HTMLElement) {
  const current = group.hasAttribute("data-current");

  return (
    group.hasAttribute("data-open") || (current && !group.hasAttribute("data-closed"))
  );
}

function section(group: HTMLElement) {
  return group.querySelector(".side-link")?.getAttribute("href") ?? "";
}

function same(before: unknown[], after: string[]) {
  return before.length === after.length && after.every((href) => before.includes(href));
}

function show(groups: HTMLElement[], open: unknown[]) {
  for (const group of groups) {
    const visible = open.includes(section(group));
    const current = group.hasAttribute("data-current");

    group.toggleAttribute("data-open", visible && !current);
    group.toggleAttribute("data-closed", !visible && current);
    group
      .querySelector("[data-side-more]")
      ?.setAttribute("aria-expanded", String(visible));
  }
}
