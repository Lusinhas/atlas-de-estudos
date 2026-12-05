import { createElement } from "react";
import { hydrateRoot } from "react-dom/client";
import { Finder } from "~/features/search/finder";

export function hydrateListing(root: HTMLElement) {
  const finder = root.querySelector("header search");
  const input = finder?.querySelector("input");

  if (finder && input) {
    const props = { initial: input.defaultValue, locked: input.disabled };
    hydrateRoot(finder, createElement(Finder, props));
  }

  const form = root.querySelector<HTMLFormElement>("form[data-catalog-filter]");
  form?.addEventListener("submit", (event) => {
    event.preventDefault();
    const destination = new URL(form.action);
    destination.search = "";

    for (const [key, value] of new FormData(form)) {
      if (typeof value === "string" && value.trim()) {
        destination.searchParams.append(key, value.trim());
      }
    }

    location.assign(destination.href);
  });
}
