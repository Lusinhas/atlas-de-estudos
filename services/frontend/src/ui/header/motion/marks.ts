import { within } from "~/ui/header/order";
import { crossDocument } from "~/ui/interaction/tokens";

const offsets = ["--mark-x", "--mark-y", "--mark-scale"];

export function slideMarks() {
  const rails = [...document.querySelectorAll<HTMLElement>("[data-marks]")];
  const navigation = window.navigation;

  if (!rails.length || !navigation) {
    return;
  }

  navigation.addEventListener("navigate", (event) => {
    if (!crossDocument(event)) {
      return;
    }

    const path = new URL(event.destination.url).pathname;

    for (const rail of rails) {
      move(rail, path, event.signal);
    }
  });
  window.addEventListener("pageswap", () => {
    document.documentElement.toggleAttribute("data-leaving", true);
  });
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) {
      document.documentElement.removeAttribute("data-leaving");
      rails.forEach(settle);
    }
  });
}

function move(rail: HTMLElement, path: string, signal: AbortSignal) {
  const links = [...rail.querySelectorAll<HTMLAnchorElement>("a")];
  const current = links.find((link) => link.hasAttribute("aria-current"));
  const target = links.find((link) => within(path, link.pathname));
  const mark = current?.querySelector<HTMLElement>(".tab-mark");

  if (!current || !target || !mark || target === current) {
    return;
  }

  const from = current.getBoundingClientRect();
  const to = target.getBoundingClientRect();

  mark.style.setProperty("--mark-x", `${to.left - from.left}px`);
  mark.style.setProperty("--mark-y", `${to.top - from.top}px`);
  mark.style.setProperty("--mark-scale", String(to.width / from.width));
  rail.toggleAttribute("data-moving", true);
  target.toggleAttribute("data-arriving", true);
  signal.addEventListener("abort", () => settle(rail), { once: true });
}

function settle(rail: HTMLElement) {
  rail.removeAttribute("data-moving");

  for (const link of rail.querySelectorAll<HTMLElement>("a")) {
    link.removeAttribute("data-arriving");
    const mark = link.querySelector<HTMLElement>(".tab-mark");

    for (const property of offsets) {
      mark?.style.removeProperty(property);
    }
  }
}
