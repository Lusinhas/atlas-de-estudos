import { Follow, type Painter } from "~/ui/marks/follow";
import { keepSlide, liftStrip } from "./carry";
import {
  carriedTab,
  forgetTab,
  linkFor,
  type Previous,
  previousTab,
  rememberTab,
} from "./history";
import { insets } from "./inset";

export class Clip implements Painter {
  private active: HTMLAnchorElement;

  constructor(
    private readonly rail: HTMLElement,
    private readonly links: HTMLAnchorElement[],
    private readonly selected: HTMLAnchorElement,
  ) {
    this.active = selected;
  }

  watch() {
    if (!this.rail.hasAttribute("data-painted")) {
      this.arrive(previousTab(this.links, this.selected));
    }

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

  resume() {
    const carried = carriedTab(this.links, this.selected);

    if (carried !== undefined) {
      this.arrive(carried ?? undefined);
    }
  }

  target(url: string) {
    const next = linkFor(this.links, url);

    return next !== this.selected ? next : undefined;
  }

  move(target: HTMLAnchorElement) {
    rememberTab(this.selected, target);
    this.paint(target, true);
  }

  swap(target: HTMLAnchorElement) {
    keepSlide(this.rail, this.selected, target);
  }

  restore(target?: HTMLAnchorElement) {
    if (target) {
      forgetTab(target);
    }

    this.paint(this.selected);
  }

  private arrive(previous?: Previous) {
    this.paint(previous?.link ?? this.selected);
    this.rail.setAttribute("data-painted", "");
    if (previous && previous.link !== this.selected) {
      getComputedStyle(this.selected, "::before").clipPath;
      this.paint(this.selected, false, previous.lag);
      liftStrip(this.rail, document.activeViewTransition);
    }
  }

  private paint(active: HTMLAnchorElement, moving = false, lag = 0) {
    this.active = active;
    const clips = insets(this.links, active);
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
