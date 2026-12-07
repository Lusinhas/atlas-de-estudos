import { Results } from "~/ui/results";
import { FilterForm, formURL } from "./query";

export function catalogResults(form: HTMLFormElement | null, container: HTMLElement) {
  const selection = new CatalogSelection(container, form);

  form?.addEventListener("change", (event) => selection.change(event));
  form?.addEventListener("submit", (event) => selection.submit(event));
  form?.addEventListener("click", (event) => selection.reset(event));
  container.addEventListener("click", (event) => void selection.page(event));
  window.addEventListener("popstate", () => selection.revisit());
}

class CatalogSelection {
  private readonly results: Results;
  private readonly filters: FilterForm;

  constructor(
    private readonly container: HTMLElement,
    form: HTMLFormElement | null,
  ) {
    this.results = new Results(container);
    this.filters = new FilterForm(form);
  }

  change({ target, currentTarget }: Event) {
    if (target instanceof HTMLInputElement && target.name === "instituicoes") {
      void this.refresh(formURL(currentTarget as HTMLFormElement, location.href));
    }
  }

  submit(event: SubmitEvent) {
    event.preventDefault();
    void this.refresh(formURL(event.currentTarget as HTMLFormElement));
  }

  reset(event: MouseEvent) {
    const link = primaryLink(event);
    const url = link && this.filters.resetTarget(link);

    if (!link || !url) {
      return;
    }

    event.preventDefault();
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
    this.filters.fill(url);
    void this.refresh(url, false);
  }

  private refresh(url: URL, push = true) {
    this.filters.reflect(url);

    return this.results.load(url, push);
  }
}

function primaryLink(event: MouseEvent) {
  const modified = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;

  if (event.button || modified || !(event.target instanceof Element)) {
    return null;
  }

  return event.target.closest("a");
}
