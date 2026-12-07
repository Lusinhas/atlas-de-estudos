import { rememberDeparture, takeDeparture } from "~/ui/navigation";

const key = "atlas:tab-origin";

export function previousTab(links: HTMLAnchorElement[], selected: HTMLAnchorElement) {
  const departed = takeDeparture(key, selected.pathname);
  const source = linkFor(
    links,
    window.navigation?.activation?.from?.url || document.referrer,
  );

  if (typeof departed === "string" && (!source || source.pathname === departed)) {
    return undefined;
  }

  return source;
}

export function rememberTab(from: HTMLAnchorElement, to: HTMLAnchorElement) {
  rememberDeparture(key, from.pathname, to.pathname);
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
