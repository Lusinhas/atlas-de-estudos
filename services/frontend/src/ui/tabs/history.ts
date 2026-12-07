const departureKey = "atlas:tab-origin";

export function previousTab(links: HTMLAnchorElement[], selected: HTMLAnchorElement) {
  const departed = takeDeparture(selected.pathname);
  const source = linkFor(
    links,
    window.navigation?.activation?.from?.url || document.referrer,
  );

  if (departed && (!source || source.pathname === departed)) {
    return undefined;
  }

  return source;
}

export function rememberDeparture(from: string, to: string) {
  try {
    sessionStorage.setItem(departureKey, JSON.stringify([from, to]));
  } catch {}
}

export function takeDeparture(destination: string): string | undefined {
  try {
    const stored = sessionStorage.getItem(departureKey);
    if (stored) {
      sessionStorage.removeItem(departureKey);
      const [from, to] = JSON.parse(stored);
      if (to === destination && typeof from === "string") {
        return from;
      }
    }
  } catch {}
}

export function linkFor(links: HTMLAnchorElement[], address?: string | null) {
  const url = address && URL.parse(address, location.href);
  if (url) {
    return links.find(
      ({ origin, pathname }) => origin === url.origin && pathname === url.pathname,
    );
  }
}
