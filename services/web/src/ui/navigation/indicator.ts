import { paintRail } from "./geometry";

const previous = new Map<string, string>();

export class SelectionRail {
  private committed = "";
  private ready = false;
  private readonly observer?: ResizeObserver;
  private expected?: HTMLElement;
  private target?: HTMLElement;

  constructor(private readonly row: HTMLElement) {
    if (typeof ResizeObserver !== "undefined") {
      this.observer = new ResizeObserver(this.refresh);
    }

    this.row.addEventListener("click", this.activate, true);
    this.row.ownerDocument.defaultView?.addEventListener("pageshow", this.restore);
    this.row.ownerDocument.addEventListener("visibilitychange", this.refresh);
  }

  select(current: string, pending?: string) {
    const links = Array.from(this.row.querySelectorAll<HTMLElement>("a, [data-tab]"));
    const find = (path?: string) =>
      path === undefined
        ? undefined
        : links.find(
            (link) => (link.getAttribute("href") ?? link.dataset.tab) === path,
          );

    const memory = this.row.dataset.railMemory;

    if (!this.ready && memory) {
      const source = find(previous.get(memory));
      previous.delete(memory);

      if (source && source !== find(current)) {
        this.show(source);
        source.querySelector(".railFace")?.getBoundingClientRect();
      }
    }

    this.committed = current;
    this.expected = find(pending) ?? find(current);
    this.restore();
    this.ready = true;
    this.observer?.disconnect();
    this.observer?.observe(this.row);

    for (const link of links) {
      this.observer?.observe(link);
    }
  }

  dispose() {
    const memory = this.row.dataset.railMemory;
    const path = memory && this.row.ownerDocument.defaultView?.location.pathname;
    const links = Array.from(this.row.querySelectorAll("a[data-tab]"));

    if (memory && links.some((link) => link.getAttribute("href") === path)) {
      previous.set(memory, this.committed);
    }

    this.observer?.disconnect();
    this.row.removeEventListener("click", this.activate, true);
    this.row.ownerDocument.defaultView?.removeEventListener("pageshow", this.restore);
    this.row.ownerDocument.removeEventListener("visibilitychange", this.refresh);
  }

  private refresh = () => paintRail(this.row, this.target);

  private restore = () => this.show(this.expected);

  private show(link?: HTMLElement) {
    if (link !== this.target) {
      this.target?.removeAttribute("data-joining");

      if (!this.target && this.ready && link?.hasAttribute("data-tab")) {
        link.dataset.joining = "";
      }
    }

    this.target = link;
    this.refresh();
  }

  private activate = (event: MouseEvent) => {
    if (
      event.button !== 0 ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey ||
      event.shiftKey
    ) {
      return;
    }

    const link = event.target instanceof Element ? event.target.closest("a") : null;

    if (link && this.row.contains(link) && (!link.target || link.target === "_self")) {
      this.show(link);
    }
  };
}
