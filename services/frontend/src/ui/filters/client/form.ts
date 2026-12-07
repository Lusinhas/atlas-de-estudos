import {
  clearInstitutions,
  clearState,
  formURL,
  selectedInstitutions,
} from "~/ui/catalog/query";

type Control = HTMLInputElement | HTMLSelectElement;

export class FilterForm {
  constructor(private readonly form: HTMLFormElement | null) {}

  resetTarget(link: HTMLAnchorElement) {
    if (this.form && link === this.all) {
      return clearInstitutions(formURL(this.form, location.href));
    }

    return link === this.clear ? new URL(link.href) : null;
  }

  reflect(url: URL) {
    const names = this.controls.map(({ name }) => name);

    this.clear?.setAttribute("data-clear", clearState(url.searchParams, names));
    this.all?.setAttribute("href", clearInstitutions(url).href);

    if (selectedInstitutions(url).size) {
      this.all?.removeAttribute("aria-current");
    } else {
      this.all?.setAttribute("aria-current", "true");
    }
  }

  fill(url: URL) {
    for (const control of this.controls) {
      fillControl(control, url);
    }
  }

  keepFocus(link: HTMLAnchorElement) {
    if (link === this.clear) {
      this.search?.focus();
    }
  }

  private get all() {
    return this.form?.querySelector<HTMLAnchorElement>("[data-all-institutions]");
  }

  private get clear() {
    return this.form?.querySelector<HTMLElement>("[data-clear]");
  }

  private get search() {
    return this.form?.querySelector<HTMLInputElement>("input[type=search][name]");
  }

  private get controls() {
    const found = this.form?.querySelectorAll<Control>("input[name], select[name]");

    return Array.from(found ?? []);
  }
}

function fillControl(control: Control, url: URL) {
  if (
    control instanceof HTMLSelectElement ||
    !/^(checkbox|radio)$/.test(control.type)
  ) {
    control.value = url.searchParams.get(control.name) ?? "";
    return;
  }

  const chosen = url.searchParams
    .getAll(control.name)
    .flatMap((value) => value.split(","))
    .map((value) => value.trim())
    .filter(Boolean);

  control.checked = control.value
    ? chosen.includes(control.value)
    : chosen.length === 0;
}

export function linkTarget(link: HTMLAnchorElement, typed?: string) {
  const target = new URL(link.href);

  if (typed === undefined || link.hasAttribute("data-filter-reset")) {
    return target;
  }

  if (typed) {
    target.searchParams.set("busca", typed);
  } else {
    target.searchParams.delete("busca");
  }

  return target;
}
