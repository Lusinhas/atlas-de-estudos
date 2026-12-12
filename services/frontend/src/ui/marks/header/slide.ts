import { currentSection, within } from "~/ui/header/order";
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
    const destination = new URL(url);
    const links = [...this.rail.querySelectorAll<HTMLAnchorElement>("a")];
    const section =
      this.rail.dataset.marks === "sections" && currentSection(destination);
    const path = section || destination.pathname;
    const target =
      links.findLast((link) => link.pathname === path && visible(link)) ??
      links.find((link) => within(path, link.pathname) && visible(link));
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

    if (!from.width || !to.width) {
      return;
    }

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

function visible(link: HTMLAnchorElement) {
  return (
    link.getClientRects().length > 0 && getComputedStyle(link).visibility === "visible"
  );
}
