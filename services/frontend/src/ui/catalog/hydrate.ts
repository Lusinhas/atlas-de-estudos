import { createElement } from "react";
import { hydrateRoot } from "react-dom/client";
import { Finder } from "~/features/search/finder";

export function hydrateListing(root: HTMLElement) {
  const finder = root.querySelector("header search");
  const input = finder?.querySelector("input");

  if (finder && input) {
    hydrateRoot(finder, createElement(Finder, { initial: input.defaultValue }));
  }

  const form = root.querySelector<HTMLFormElement>("form[data-catalog-filter]");
  if (!form) {
    return;
  }

  const links = form.querySelector("[data-filter-links]");
  if (links) {
    for (const type of ["pointerdown", "contextmenu", "click"]) {
      links.addEventListener(type, (event) => applyDraft(form, event.target));
    }
  }

  form.addEventListener("submit", (event) => {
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

function applyDraft(form: HTMLFormElement, target: EventTarget | null) {
  const link = target instanceof Element ? target.closest("a") : null;
  if (!link) {
    return;
  }

  const query = new URLSearchParams(link.search);
  for (const input of form.querySelectorAll<HTMLInputElement>(
    'input:is([type="search"], [type="text"])[name]',
  )) {
    const value = input.value.trim();
    if (value) {
      query.set(input.name, value);
    } else {
      query.delete(input.name);
    }
  }

  link.search = query.toString();
}
