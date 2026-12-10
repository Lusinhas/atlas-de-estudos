import { crossDocument, plainClick } from "~/ui/navigation";

export interface Painter {
  target(url: string): HTMLAnchorElement | undefined;
  move(target: HTMLAnchorElement): void;
  swap?(target: HTMLAnchorElement): void;
  restore(target?: HTMLAnchorElement): void;
}

export class Follow {
  constructor(
    private readonly rail: HTMLElement,
    private readonly painter: Painter,
    private readonly clicks = false,
  ) {}

  watch() {
    const navigation = window.navigation;
    navigation?.addEventListener("navigate", this.navigate);
    if (!navigation && this.clicks) {
      this.rail.addEventListener("click", this.click);
    }
    window.addEventListener("pageswap", this.swapped);
    window.addEventListener("pageshow", this.shown);

    return () => {
      navigation?.removeEventListener("navigate", this.navigate);
      this.rail.removeEventListener("click", this.click);
      window.removeEventListener("pageswap", this.swapped);
      window.removeEventListener("pageshow", this.shown);
    };
  }

  private readonly navigate = (event: NavigateEvent) => {
    const target = crossDocument(event) && this.painter.target(event.destination.url);
    if (!target) {
      return;
    }

    this.painter.move(target);
    event.signal.addEventListener("abort", () => this.painter.restore(target), {
      once: true,
    });
  };

  private readonly click = (event: MouseEvent) => {
    const link = event.target instanceof Element && event.target.closest("a[href]");
    const target =
      link instanceof HTMLAnchorElement &&
      plainClick(event) &&
      this.painter.target(link.href);

    if (target) {
      this.painter.move(target);
    }
  };

  private readonly swapped = ({ activation }: PageSwapEvent) => {
    const url = activation?.entry.url;
    const target = url ? this.painter.target(url) : undefined;

    if (target) {
      this.painter.swap?.(target);
    }
  };

  private readonly shown = (event: PageTransitionEvent) => {
    if (event.persisted) {
      this.painter.restore();
    }
  };
}
