import { createElement } from "react";
import { hydrateRoot } from "react-dom/client";
import type { Snapshot } from "~/application/routing";
import { isListing } from "~/application/routing/section";
import { watchAccess } from "~/features/identity/access";
import { captureProse } from "~/features/lesson/prose";
import { watchAppearance } from "~/ui/appearance";
import { adoptSite } from "~/ui/brand";
import { hydrateListing } from "~/ui/catalog";
import { watchConnection, watchSync } from "~/ui/header";
import { Atlas } from "./app";
import { entryMotion } from "./motion";
import { islands, view } from "./view";

const payload = document.getElementById("atlas-state");
const root = document.getElementById("atlas");

if (payload?.textContent && root) {
  const page: Snapshot = JSON.parse(payload.textContent);
  adoptSite(page.site);
  watchAccess(!!page.student?.restricted, !!page.student?.id);
  watchAppearance();
  entryMotion();
  watchConnection();
  watchSync();

  if (isListing(page)) {
    hydrateListing(root, islands);
  } else {
    captureProse(root);
    const Page = await view(page.url, page.status, page.landing);
    const screen = Page
      ? createElement(Page, { url: page.url, data: page.data })
      : null;

    hydrateRoot(root, createElement(Atlas, { page, screen }));
  }
}
