import { linkStep, type Step } from "./steps";

export interface Clicked {
  link: HTMLAnchorElement;
  url: URL;
  step: Step;
}

export function clickedStep(event: MouseEvent): Clicked | undefined {
  const link = target(event);
  const url = link ? new URL(link.href) : undefined;
  const step = url && link ? stepOf(url, link) : undefined;

  return link && url && step ? { link, url, step } : undefined;
}

function target(event: MouseEvent) {
  if (event.defaultPrevented || event.button !== 0) {
    return undefined;
  }

  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
    return undefined;
  }

  const link = (event.target as Element | null)?.closest?.("a[href]");

  return link instanceof HTMLAnchorElement && !link.target ? link : undefined;
}

function stepOf(url: URL, link: HTMLAnchorElement) {
  if (url.origin !== location.origin) {
    return undefined;
  }

  if (url.pathname === "/admin" && link.closest("#menu-mais")) {
    return "equipe";
  }

  return linkStep(url);
}
