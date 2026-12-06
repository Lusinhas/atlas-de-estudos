import { Results } from "~/ui/results";
import { clearInstitutions, clearState, formURL, selectedInstitutions } from "./query";

export function catalogResults(form: HTMLFormElement | null, container: HTMLElement) {
  const results = new Results(container);
  const all = form?.querySelector<HTMLAnchorElement>("[data-all-institutions]");
  const clear = form?.querySelector<HTMLElement>("[data-clear]");
  const controls = Array.from(form?.querySelectorAll("input, select") ?? []) as (
    | HTMLInputElement
    | HTMLSelectElement
  )[];

  function refresh(url: URL, push = true) {
    if (clear) {
      clear.dataset.clear = clearState(
        url.searchParams,
        controls.map(({ name }) => name),
      );
    }

    if (all) {
      all.href = clearInstitutions(url).href;
      if (selectedInstitutions(url).size) {
        all.removeAttribute("aria-current");
      } else {
        all.setAttribute("aria-current", "true");
      }
    }

    return results.load(url, push);
  }

  function restore(url: URL) {
    const selected = selectedInstitutions(url);
    for (const control of controls) {
      if (control instanceof HTMLInputElement && control.type === "checkbox") {
        control.checked = selected.has(control.value);
      } else {
        control.value = url.searchParams.get(control.name) ?? "";
      }
    }
  }

  form?.addEventListener("change", (event) => {
    if (
      event.target instanceof HTMLInputElement &&
      event.target.name === "instituicoes"
    ) {
      void refresh(formURL(form, location.href));
    }
  });

  form?.addEventListener("submit", (event) => {
    event.preventDefault();
    void refresh(formURL(form));
  });

  form?.addEventListener("click", (event) => {
    const link = primaryLink(event);
    if (!link || (link !== all && link !== clear)) {
      return;
    }

    event.preventDefault();
    const url =
      link === all
        ? clearInstitutions(formURL(form, location.href))
        : new URL(link.href);
    restore(url);
    void refresh(url);
  });

  container.addEventListener("click", async (event) => {
    const link = primaryLink(event);
    if (!link?.closest(".pr-pager")) {
      return;
    }

    event.preventDefault();
    await refresh(new URL(link.href));
    if (!container.hasAttribute("aria-busy") && !link.isConnected) {
      container.focus({ preventScroll: true });
      container.scrollIntoView({ block: "start", behavior: "instant" });
    }
  });

  window.addEventListener("popstate", () => {
    const url = new URL(location.href);
    restore(url);
    void refresh(url, false);
  });
}

function primaryLink(event: MouseEvent) {
  if (
    event.button ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  ) {
    return null;
  }

  return event.target instanceof Element ? event.target.closest("a") : null;
}
