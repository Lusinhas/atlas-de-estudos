const originKey = "atlas:tab-origin";

export function previousTab(links: HTMLAnchorElement[], selected: HTMLAnchorElement) {
  return linkFor(
    links,
    takeOrigin(selected.pathname) ||
      window.navigation?.activation?.from?.url ||
      document.referrer,
  );
}

export function watchTabNavigation(
  rail: HTMLElement,
  links: HTMLAnchorElement[],
  selected: HTMLAnchorElement,
  paint: (active: HTMLAnchorElement, moving?: boolean) => void,
) {
  const navigation = window.navigation;
  const restore = () => paint(selected);
  const shown = (event: PageTransitionEvent) => {
    if (event.persisted) {
      restore();
    }
  };
  const follow = (event: NavigateEvent) => {
    if (
      !event.canIntercept ||
      event.destination.sameDocument ||
      event.downloadRequest
    ) {
      return;
    }

    const next = linkFor(links, event.destination.url);
    if (next && next !== selected) {
      select(next);
      event.signal.addEventListener(
        "abort",
        () => {
          takeOrigin(next.pathname);
          restore();
        },
        { once: true },
      );
    }
  };
  const click = (event: MouseEvent) => {
    const link = event.target instanceof Element && event.target.closest("a[href]");
    if (
      link instanceof HTMLAnchorElement &&
      link !== selected &&
      !event.defaultPrevented &&
      !event.button &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey &&
      !event.shiftKey
    ) {
      select(link);
    }
  };

  function select(next: HTMLAnchorElement) {
    try {
      sessionStorage.setItem(
        originKey,
        JSON.stringify([selected.pathname, next.pathname]),
      );
    } catch {}

    paint(next, true);
  }

  navigation?.addEventListener("navigate", follow);
  if (!navigation) {
    rail.addEventListener("click", click);
  }
  window.addEventListener("pageshow", shown);
  return () => {
    navigation?.removeEventListener("navigate", follow);
    rail.removeEventListener("click", click);
    window.removeEventListener("pageshow", shown);
  };
}

function takeOrigin(destination: string): string | undefined {
  try {
    const stored = sessionStorage.getItem(originKey);
    if (stored) {
      sessionStorage.removeItem(originKey);
      const [from, to] = JSON.parse(stored);
      if (to === destination && typeof from === "string") {
        return from;
      }
    }
  } catch {}
}

function linkFor(links: HTMLAnchorElement[], address?: string | null) {
  const url = address && URL.parse(address, location.href);
  if (url) {
    return links.find(
      ({ origin, pathname }) => origin === url.origin && pathname === url.pathname,
    );
  }
}
