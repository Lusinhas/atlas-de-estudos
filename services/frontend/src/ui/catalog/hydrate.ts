import { createElement } from "react";
import { hydrateRoot } from "react-dom/client";
import { Finder } from "~/features/search/finder";
import { hideUnavailableIllustrations } from "~/ui/elements";
import { emblemScenes } from "~/ui/emblem";
import { closePopovers, FilterControls } from "~/ui/filters";
import { type Islands, mountIslands } from "~/ui/islands";
import { paintTabs } from "~/ui/marks";
import { formURL } from "./query";
import { CatalogSelection } from "./selection";

export function hydrateListing(root: HTMLElement, islands: Islands = {}) {
  hideUnavailableIllustrations(root);
  void mountIslands(root, islands);
  for (const [box, scene] of emblemScenes(root)) {
    hydrateRoot(box, scene);
  }

  const tabs = root.querySelector<HTMLElement>("[data-tab-strip]");
  if (tabs) {
    paintTabs(tabs);
  }

  const finder = root.querySelector("header search");
  const input = finder?.querySelector("input");

  if (finder && input) {
    hydrateRoot(finder, createElement(Finder, { initial: input.defaultValue }));
  }

  const form = root.querySelector<HTMLFormElement>("form[data-catalog-filter]");
  const results = root.querySelector<HTMLElement>("[data-catalog-results]");
  const controls = form?.matches("[data-filter-bar]") ? new FilterControls(form) : null;
  if (results) {
    catalogResults(form, results, controls, () => mountIslands(results, islands));
    return;
  }

  form?.addEventListener("submit", (event) => {
    event.preventDefault();
    closePopovers(form);
    location.assign(formURL(form).href);
  });
}

export function catalogResults(
  form: HTMLFormElement | null,
  container: HTMLElement,
  controls: FilterControls | null = null,
  updated: () => unknown = () => undefined,
) {
  const selection = new CatalogSelection(container, form, controls, updated);

  form?.addEventListener("change", (event) => selection.change(event));
  form?.addEventListener("submit", (event) => selection.submit(event));
  form?.addEventListener("click", (event) => selection.follow(event));
  container.addEventListener("click", (event) => void selection.page(event));
  window.addEventListener("popstate", () => selection.revisit());
}
