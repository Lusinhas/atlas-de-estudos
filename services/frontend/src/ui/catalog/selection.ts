import {
  closePopovers,
  type FilterControls,
  FilterForm,
  linkTarget,
} from "~/ui/filters";
import { Results } from "~/ui/results";
import { formURL, primaryLink, resultsAddress } from "./query";

export class CatalogSelection {
  private readonly results: Results;
  private readonly filters: FilterForm;
  private shown = resultsAddress(location.href);

  constructor(
    private readonly container: HTMLElement,
    private readonly form: HTMLFormElement | null,
    private readonly controls: FilterControls | null,
    private readonly updated: () => unknown,
  ) {
    this.results = new Results(container, form ? [form] : []);
    this.filters = new FilterForm(form);
  }

  change({ target, currentTarget }: Event) {
    const batched = target instanceof Element && target.closest("[data-filter-batch]");
    const select = target instanceof HTMLSelectElement;
    const boards = target instanceof HTMLInputElement && target.name === "instituicoes";

    if (!batched && (select || boards)) {
      void this.refresh(formURL(currentTarget as HTMLFormElement, location.href));
    }
  }

  submit(event: SubmitEvent) {
    const form = event.currentTarget as HTMLFormElement;

    event.preventDefault();
    closePopovers(form);
    void this.refresh(formURL(form));
  }

  follow(event: MouseEvent) {
    const link = primaryLink(event);
    const url = link && this.target(link);

    if (!link || !url) {
      return;
    }

    event.preventDefault();
    closePopovers(this.form);
    this.filters.fill(url);
    this.filters.keepFocus(link);
    void this.refresh(url);
  }

  async page(event: MouseEvent) {
    const link = primaryLink(event);

    if (!link?.closest(".pr-pager")) {
      return;
    }

    event.preventDefault();
    await this.refresh(new URL(link.href));

    if (!this.container.hasAttribute("aria-busy") && !link.isConnected) {
      this.container.focus({ preventScroll: true });
      this.container.scrollIntoView({ block: "start", behavior: "instant" });
    }
  }

  revisit() {
    const url = new URL(location.href);

    if (resultsAddress(url) === this.shown) {
      return;
    }

    this.filters.fill(url);
    void this.refresh(url, false);
  }

  private target(link: HTMLAnchorElement) {
    if (link.hasAttribute("data-filter-link")) {
      return linkTarget(link, this.controls?.query());
    }

    return this.filters.resetTarget(link);
  }

  private async refresh(url: URL, push = true) {
    this.filters.reflect(url);
    const page = await this.results.load(url, push, (fresh) =>
      this.controls?.sync(fresh),
    );

    if (page) {
      this.shown = resultsAddress(url);
      this.updated();
    }
  }
}
