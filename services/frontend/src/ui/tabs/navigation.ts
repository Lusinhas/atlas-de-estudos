import { linkFor, rememberDeparture, takeDeparture } from "./history";

type Paint = (active: HTMLAnchorElement, moving?: boolean) => void;

export class TabNavigation {
  constructor(
    private readonly rail: HTMLElement,
    private readonly links: HTMLAnchorElement[],
    private readonly selected: HTMLAnchorElement,
    private readonly paint: Paint,
  ) {}

  watch() {
    const navigation = window.navigation;
    navigation?.addEventListener("navigate", this.follow);
    if (!navigation) {
      this.rail.addEventListener("click", this.click);
    }
    window.addEventListener("pageshow", this.shown);

    return () => {
      navigation?.removeEventListener("navigate", this.follow);
      this.rail.removeEventListener("click", this.click);
      window.removeEventListener("pageshow", this.shown);
    };
  }

  private readonly follow = (event: NavigateEvent) => {
    if (
      !event.canIntercept ||
      event.destination.sameDocument ||
      event.downloadRequest
    ) {
      return;
    }

    const next = linkFor(this.links, event.destination.url);
    if (next && next !== this.selected) {
      this.select(next);
      event.signal.addEventListener("abort", () => this.cancel(next), { once: true });
    }
  };

  private readonly click = (event: MouseEvent) => {
    const link = event.target instanceof Element && event.target.closest("a[href]");
    if (link instanceof HTMLAnchorElement && link !== this.selected && plain(event)) {
      this.select(link);
    }
  };

  private readonly shown = (event: PageTransitionEvent) => {
    if (event.persisted) {
      this.paint(this.selected);
    }
  };

  private select(next: HTMLAnchorElement) {
    rememberDeparture(this.selected.pathname, next.pathname);
    this.paint(next, true);
  }

  private cancel(next: HTMLAnchorElement) {
    takeDeparture(next.pathname);
    this.paint(this.selected);
  }
}

function plain(event: MouseEvent) {
  return (
    !event.defaultPrevented &&
    !event.button &&
    !event.ctrlKey &&
    !event.metaKey &&
    !event.altKey &&
    !event.shiftKey
  );
}
