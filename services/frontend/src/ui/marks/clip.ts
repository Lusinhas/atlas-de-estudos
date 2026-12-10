import { reducedMotion } from "~/ui/motion";
import { Follow, type Painter } from "./follow";
import { forgetTab, linkFor, previousTab, rememberTab } from "./history";

const corner = "round var(--tab-radius, 0px)";

export function paintTabs(rail: HTMLElement) {
  const links = [...rail.querySelectorAll<HTMLAnchorElement>("a[href]")];
  const selected = links.find((link) => link.ariaCurrent === "page");

  if (!selected || reducedMotion()) {
    return;
  }

  return new Clip(rail, links, selected).watch();
}

class Clip implements Painter {
  private active: HTMLAnchorElement;

  constructor(
    private readonly rail: HTMLElement,
    private readonly links: HTMLAnchorElement[],
    private readonly selected: HTMLAnchorElement,
  ) {
    this.active = selected;
  }

  watch() {
    this.arrive();
    const stopNavigation = new Follow(this.rail, this, true).watch();
    const observer = new ResizeObserver(() => this.paint(this.active));
    for (const element of [this.rail, ...this.links]) {
      observer.observe(element);
    }

    return () => {
      observer.disconnect();
      stopNavigation();
      this.rail.removeAttribute("data-painted");
      this.rail.removeAttribute("data-moving");
    };
  }

  target(url: string) {
    const next = linkFor(this.links, url);

    return next !== this.selected ? next : undefined;
  }

  move(target: HTMLAnchorElement) {
    rememberTab(this.selected, target);
    this.paint(target, true);
  }

  restore(target?: HTMLAnchorElement) {
    if (target) {
      forgetTab(target);
    }

    this.paint(this.selected);
  }

  private arrive() {
    const previous = previousTab(this.links, this.selected);

    this.paint(previous?.link ?? this.selected);
    this.rail.setAttribute("data-painted", "");
    if (previous && previous.link !== this.selected) {
      getComputedStyle(this.selected, "::before").clipPath;
      this.paint(this.selected, false, previous.age);
    }
  }

  private paint(active: HTMLAnchorElement, moving = false, lag = 0) {
    this.active = active;
    const bounds = active.getBoundingClientRect();
    const clips = this.links.map((link) => inset(link, bounds));
    const painted = this.links.map((link) => link.style.getPropertyValue("--tab-clip"));
    if (painted.every((clip, index) => clip === clips[index])) {
      return;
    }

    this.rail.toggleAttribute("data-moving", moving);
    this.rail.style.setProperty("--tab-lag", `${-lag}ms`);
    this.links.forEach((link, index) => {
      link.style.setProperty("--tab-clip", clips[index]);
    });
  }
}

function inset(link: HTMLElement, active: DOMRect) {
  const box = link.getBoundingClientRect();
  const top = active.top - box.top;
  const right = box.right - active.right;
  const bottom = box.bottom - active.bottom;
  const left = active.left - box.left;

  return `inset(${top}px ${right}px ${bottom}px ${left}px ${corner})`;
}
