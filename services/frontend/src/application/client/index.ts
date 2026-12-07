import { createElement } from "react";
import { hydrateRoot } from "react-dom/client";
import type { Snapshot } from "~/application/routing";
import { isListing } from "~/application/routing/catalog";
import { watchAccess } from "~/features/identity/access";
import { hydrateListing } from "~/ui/catalog";
import { watchConnection } from "~/ui/header";
import { Atlas } from "./app";
import { entryMotion } from "./motion";
import { view } from "./view";

const payload = document.getElementById("atlas-state");
const root = document.getElementById("atlas");

document.querySelector("link[data-math]")?.setAttribute("media", "all");

if (payload?.textContent && root) {
  const page: Snapshot = JSON.parse(payload.textContent);
  watchAccess(!!page.student?.restricted, !!page.student?.id);
  entryMotion();
  watchConnection();

  if (isListing(page)) {
    hydrateListing(root);
  } else {
    const Page = await view(page.url, page.status, page.landing);
    const screen = Page
      ? createElement(Page, { url: page.url, data: page.data })
      : null;

    hydrateRoot(root, createElement(Atlas, { page, screen }));
  }
}
