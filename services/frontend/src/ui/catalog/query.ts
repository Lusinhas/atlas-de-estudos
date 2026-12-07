type Control = HTMLInputElement | HTMLSelectElement;

export function formURL(form: HTMLFormElement, source = form.action) {
  const target = new URL(source);
  target.searchParams.delete("pagina");

  for (const control of form.elements) {
    const name = control.getAttribute("name");
    if (name) {
      target.searchParams.delete(name);
    }
  }

  for (const [key, value] of new FormData(form)) {
    if (typeof value === "string" && value.trim()) {
      target.searchParams.append(key, value.trim());
    }
  }

  return target;
}

export function selectedInstitutions(url: URL) {
  return new Set(
    url.searchParams
      .getAll("instituicoes")
      .flatMap((value) => value.split(","))
      .map((value) => value.trim())
      .filter(Boolean),
  );
}

export function clearInstitutions(url: URL) {
  const cleared = new URL(url);
  cleared.searchParams.delete("instituicoes");
  cleared.searchParams.delete("pagina");

  return cleared;
}

export function clearState(params: URLSearchParams, names: string[]) {
  return names.some((name) => params.getAll(name).some((value) => value.trim()))
    ? "active"
    : "empty";
}

export class FilterForm {
  private readonly all: HTMLAnchorElement | null;
  private readonly clear: HTMLElement | null;
  private readonly search: HTMLInputElement | null;
  private readonly controls: Control[];

  constructor(private readonly form: HTMLFormElement | null) {
    this.all =
      form?.querySelector<HTMLAnchorElement>("[data-all-institutions]") ?? null;
    this.clear = form?.querySelector<HTMLElement>("[data-clear]") ?? null;
    this.search = form?.querySelector<HTMLInputElement>("input[type=search]") ?? null;
    this.controls = Array.from(form?.querySelectorAll<Control>("input, select") ?? []);
  }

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
    const selected = selectedInstitutions(url);

    for (const control of this.controls) {
      if (control instanceof HTMLInputElement && control.type === "checkbox") {
        control.checked = selected.has(control.value);
      } else {
        control.value = url.searchParams.get(control.name) ?? "";
      }
    }
  }

  keepFocus(link: HTMLAnchorElement) {
    if (link === this.clear) {
      this.search?.focus();
    }
  }
}
