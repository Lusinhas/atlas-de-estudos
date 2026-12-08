import { matchOptions, stepOption, visibleOptions } from "./find";
import { captureFocus, restoreFocus } from "./focus";

export class FilterControls {
  constructor(private readonly form: HTMLFormElement) {
    form.addEventListener("toggle", (event) => this.opened(event), true);
    form.addEventListener("input", (event) => this.search(event));
    form.addEventListener("keydown", (event) => this.key(event));
    this.reveal();
  }

  close() {
    closePopovers(this.form);
  }

  query() {
    const input = this.form.querySelector<HTMLInputElement>('input[name="busca"]');

    return input?.value.trim() ?? "";
  }

  sync(page: Document) {
    const name = this.form.dataset.filterBar;
    const fresh = page.querySelector<HTMLFormElement>(
      `form[data-filter-bar="${name}"]`,
    );
    const status = this.form.querySelector<HTMLElement>("[data-filter-status]");

    if (!fresh || !status) {
      return;
    }

    const focus = captureFocus(this.form);
    this.replace(fresh, status);
    this.reveal();
    restoreFocus(this.form, focus);
    status.textContent =
      this.form.querySelector("[data-filter-total]")?.textContent ?? "";
  }

  private replace(fresh: HTMLFormElement, status: HTMLElement) {
    const incoming = Array.from(fresh.children).filter(
      (node) => !node.matches("[data-filter-status]"),
    );

    for (const child of Array.from(this.form.children)) {
      if (child !== status) {
        child.remove();
      }
    }

    status.before(...incoming);
  }

  private reveal() {
    for (const input of this.form.querySelectorAll<HTMLElement>("[data-filter-find]")) {
      input.hidden = false;
    }
  }

  private opened(event: Event) {
    const menu = event.target;
    const open = event instanceof ToggleEvent && event.newState === "open";

    if (!open || !(menu instanceof HTMLElement) || !menu.matches(".filters-menu")) {
      return;
    }

    const find = menu.querySelector<HTMLElement>("[data-filter-find]:not([hidden])");
    const current = menu.querySelector<HTMLElement>("a[aria-current]");
    (find ?? current ?? visibleOptions(menu)[0])?.focus({ preventScroll: true });
  }

  private search({ target }: Event) {
    if (target instanceof HTMLInputElement && target.matches("[data-filter-find]")) {
      matchOptions(target);
    }
  }

  private key(event: KeyboardEvent) {
    const menu = (event.target as Element).closest(".filters-menu");

    if (!menu) {
      return;
    }

    if (event.key === "Enter" && event.target instanceof HTMLInputElement) {
      event.preventDefault();
      visibleOptions(menu)[0]?.click();
      return;
    }

    stepOption(menu, event);
  }
}

export function closePopovers(form: HTMLFormElement | null) {
  for (const open of form?.querySelectorAll<HTMLElement>(":popover-open") ?? []) {
    open.hidePopover();
  }
}
