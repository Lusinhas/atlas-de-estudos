import { reducedMotion } from "~/ui/motion";
import { Clip } from "./clip";

export function paintTabs(rail: HTMLElement) {
  return strip(rail)?.watch();
}

export function resumeTabs() {
  for (const rail of document.querySelectorAll<HTMLElement>("[data-tab-strip]")) {
    strip(rail)?.resume();
  }
}

function strip(rail: HTMLElement) {
  const links = [...rail.querySelectorAll<HTMLAnchorElement>("a[href]")];
  const selected = links.find((link) => link.ariaCurrent === "page");

  return selected && !reducedMotion() ? new Clip(rail, links, selected) : undefined;
}
