import { clearInstitutions, formURL, selectedInstitutions } from "./query";

export function archiveFilters(form: HTMLFormElement, results: HTMLElement) {
  const all = form.querySelector<HTMLAnchorElement>("[data-all-institutions]");
  const inputs = [...form.querySelectorAll("input")];
  const choices = inputs.filter((input) => input.name === "instituicoes");
  let pending: AbortController | undefined;

  function reflect(target: URL) {
    const clear = form.querySelector<HTMLElement>("[data-clear]");
    if (clear) {
      clear.dataset.clear = target.search ? "active" : "empty";
    }

    if (all) {
      all.href = clearInstitutions(target).href;

      if (choices.some((choice) => choice.checked)) {
        all.removeAttribute("aria-current");
      } else {
        all.setAttribute("aria-current", "true");
      }
    }
  }

  async function refresh(target: URL, push: boolean) {
    pending?.abort();
    const controller = new AbortController();
    pending = controller;
    reflect(target);
    results.setAttribute("aria-busy", "true");

    try {
      const response = await fetch(target, { signal: controller.signal });
      if (!response.ok || response.redirected) {
        throw new Error("Arquivo indisponível");
      }

      const html = new DOMParser().parseFromString(await response.text(), "text/html");
      const next = html.querySelector("[data-exam-results]");
      if (!next) {
        throw new Error("Arquivo indisponível");
      }

      if (pending === controller) {
        results.replaceChildren(...next.children);
        if (push && target.href !== location.href) {
          history.pushState(null, "", target);
        }
      }
    } catch {
      if (!controller.signal.aborted) {
        location.assign(target.href);
      }
    } finally {
      if (pending === controller) {
        results.removeAttribute("aria-busy");
      }
    }
  }

  form.addEventListener("change", (event) => {
    if (choices.includes(event.target as HTMLInputElement)) {
      void refresh(formURL(form, location.href), true);
    }
  });

  all?.addEventListener("click", (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
      return;
    }

    event.preventDefault();
    for (const choice of choices) {
      choice.checked = false;
    }

    void refresh(formURL(form, location.href), true);
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    void refresh(formURL(form, location.href), true);
  });

  window.addEventListener("popstate", () => {
    const target = new URL(location.href);
    const selected = selectedInstitutions(target);
    for (const input of inputs) {
      if (input.type === "checkbox") {
        input.checked = selected.has(input.value);
      } else {
        input.value = target.searchParams.get(input.name) ?? "";
      }
    }

    void refresh(target, false);
  });
}
