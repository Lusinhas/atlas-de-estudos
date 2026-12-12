import { loadMath } from "~/ui/math";
import { showResults } from "./rows";

export class Results {
  private pending?: AbortController;

  constructor(
    private readonly container: HTMLElement,
    private readonly companions: HTMLElement[] = [],
  ) {}

  async load(
    target: URL,
    push: boolean,
    apply?: (page: Document) => void,
  ): Promise<Document | null> {
    this.pending?.abort();
    const request = new AbortController();
    this.pending = request;
    const { signal } = request;
    this.container.dataset.updated = "";
    this.container.setAttribute("aria-busy", "true");

    try {
      const response = await fetch(target, { signal });
      if (!response.ok || response.redirected) {
        throw new Error("Resultados indisponíveis.");
      }

      const html = new DOMParser().parseFromString(await response.text(), "text/html");
      const next = html.querySelector("[data-catalog-results]");
      if (!next) {
        throw new Error("Resultados indisponíveis.");
      }

      signal.throwIfAborted();

      if (html.querySelector("link[data-math]")) {
        loadMath();
      }

      await showResults(this.container, next, signal, {
        companions: this.companions,
        apply: () => apply?.(html),
      });
      signal.throwIfAborted();

      if (push && target.href !== location.href) {
        history.pushState(null, "", target);
      }

      return html;
    } catch {
      if (!signal.aborted) {
        location.assign(target.href);
      }

      return null;
    } finally {
      if (this.pending === request) {
        this.container.removeAttribute("aria-busy");
      }
    }
  }
}
