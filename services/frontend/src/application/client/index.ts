import { createElement } from "react";
import { hydrateRoot } from "react-dom/client";
import type { Snapshot } from "~/application/routing";
import { Atlas } from "./app";
import { entryMotion } from "./motion";
import { view } from "./view";
import "~/features/notebook/appearance";
import "~/features/practice/appearance/entry/style.css";
import "~/features/study/appearance";
import "~/ui/styles";
import "~/features/home/styles";
import "~/features/search/styles";
import "~/features/editor/styles";

const payload = document.getElementById("atlas-state");
const root = document.getElementById("atlas");

if (payload?.textContent && root) {
  const page: Snapshot = JSON.parse(payload.textContent);
  entryMotion();

  const Page = await view(page.url, page.status);
  const screen = Page ? createElement(Page, { url: page.url, data: page.data }) : null;

  hydrateRoot(root, createElement(Atlas, { page, screen }));
}
