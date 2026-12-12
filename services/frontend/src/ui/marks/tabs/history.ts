import { motionDuration } from "~/ui/interaction";
import {
  type Departure,
  painted,
  rememberDeparture,
  takeDeparture,
} from "~/ui/navigation";

export interface Previous {
  link: HTMLAnchorElement;
  lag: number;
}

const key = "atlas:tab-origin";

export function previousTab(
  links: HTMLAnchorElement[],
  selected: HTMLAnchorElement,
): Previous | undefined {
  const carried = carriedTab(links, selected);

  if (carried !== undefined) {
    return carried ?? undefined;
  }

  const source = linkFor(
    links,
    window.navigation?.activation?.from?.url || document.referrer,
  );

  return source && { link: source, lag: 0 };
}

export function carriedTab(
  links: HTMLAnchorElement[],
  selected: HTMLAnchorElement,
): Previous | null | undefined {
  const departed = takeDeparture(key, selected.pathname);

  return departed && (resumed(links, departed) ?? null);
}

export function rememberTab(
  from: HTMLAnchorElement,
  to: HTMLAnchorElement,
  elapsed?: number,
) {
  rememberDeparture(key, [from.pathname, elapsed ?? null], to.pathname);
}

export function forgetTab(to: HTMLAnchorElement) {
  takeDeparture(key, to.pathname);
}

export function linkFor(links: HTMLAnchorElement[], address?: string | null) {
  const url = address && URL.parse(address, location.href);
  if (url) {
    return links.find(
      ({ origin, pathname }) => origin === url.origin && pathname === url.pathname,
    );
  }
}

function resumed(links: HTMLAnchorElement[], { from, age }: Departure) {
  const [path, elapsed] = Array.isArray(from) ? from : [];
  const link = typeof path === "string" ? linkFor(links, path) : undefined;
  const lag = typeof elapsed === "number" ? elapsed : age;

  return link && resumes(lag) ? { link, lag } : undefined;
}

function resumes(lag: number) {
  return lag < motionDuration("--duration-slow", 260) && !painted();
}
