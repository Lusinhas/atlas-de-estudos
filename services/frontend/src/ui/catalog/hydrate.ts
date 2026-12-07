import { createElement } from "react";
import { hydrateRoot } from "react-dom/client";
import { Finder } from "~/features/search/finder";
import { hideUnavailableIllustrations } from "~/ui/elements";
import { emblemScenes } from "~/ui/emblem";
import { paintTabs } from "~/ui/marks";
import { formURL } from "./query";
import { catalogResults } from "./selection";

export function hydrateListing(root: HTMLElement) {
  hideUnavailableIllustrations(root);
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
  if (results) {
    catalogResults(form, results);
    return;
  }

  form?.addEventListener("submit", (event) => {
    event.preventDefault();
    location.assign(formURL(form).href);
  });
}
