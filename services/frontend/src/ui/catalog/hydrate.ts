import { createElement } from "react";
import { hydrateRoot } from "react-dom/client";
import { Finder } from "~/features/search/finder";
import { formURL } from "./query";
import { archiveFilters } from "./selection";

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

  const results = root.querySelector<HTMLElement>("[data-exam-results]");
  if (results) {
    archiveFilters(form, results);
    return;
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    location.assign(formURL(form).href);
  });
}
