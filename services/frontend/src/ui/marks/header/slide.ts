import { within } from "~/ui/header/order";
import { Follow, type Painter } from "~/ui/marks/follow";

const offsets = ["--mark-x", "--mark-y", "--mark-scale"];

export function slideMarks() {
  const rails = [...document.querySelectorAll<HTMLElement>("[data-marks]")];
  const root = document.documentElement;

  if (!rails.length || !window.navigation) {
    return;
  }

  for (const rail of rails) {
    new Follow(rail, new Slide(rail)).watch();
  }
  window.addEventListener("pageswap", () => {
    root.toggleAttribute("data-leaving", true);
  });
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) {
      root.removeAttribute("data-leaving");
    }
  });
}

class Slide implements Painter {
  constructor(private readonly rail: HTMLElement) {}

  target(url: string) {
    const path = new URL(url).pathname;
    const links = [...this.rail.querySelectorAll<HTMLAnchorElement>("a")];
    const target = links.find((link) => within(path, link.pathname));
    const current = this.current();

    return current && target !== current.link ? target : undefined;
  }

  move(target: HTMLAnchorElement) {
    const current = this.current();
    if (!current) {
      return;
    }

    const from = current.link.getBoundingClientRect();
    const to = target.getBoundingClientRect();

    current.mark.style.setProperty("--mark-x", `${to.left - from.left}px`);
    current.mark.style.setProperty("--mark-y", `${to.top - from.top}px`);
    current.mark.style.setProperty("--mark-scale", String(to.width / from.width));
    this.rail.toggleAttribute("data-moving", true);
    target.toggleAttribute("data-arriving", true);
  }

  restore() {
    this.rail.removeAttribute("data-moving");

    for (const link of this.rail.querySelectorAll<HTMLElement>("a")) {
      link.removeAttribute("data-arriving");
      const mark = link.querySelector<HTMLElement>(".tab-mark");

      for (const property of offsets) {
        mark?.style.removeProperty(property);
      }
    }
  }

  private current() {
    const link = this.rail.querySelector<HTMLAnchorElement>("a[aria-current]");
    const mark = link?.querySelector<HTMLElement>(".tab-mark");

    return link && mark ? { link, mark } : undefined;
  }
}
