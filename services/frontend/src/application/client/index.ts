import { createElement } from "react";
import { hydrateRoot } from "react-dom/client";
import type { Snapshot } from "~/application/routing";
import { watchAccess } from "~/features/identity/access";
import { Atlas } from "./app";
import { entryMotion } from "./motion";
import { view } from "./view";
import "~/styles";

const payload = document.getElementById("atlas-state");
const root = document.getElementById("atlas");

if (payload?.textContent && root) {
  const page: Snapshot = JSON.parse(payload.textContent);
  watchAccess(!!page.student?.restricted, !!page.student?.id);
  entryMotion();

  const Page = await view(page.url, page.status, page.landing);
  const screen = Page ? createElement(Page, { url: page.url, data: page.data }) : null;

  hydrateRoot(root, createElement(Atlas, { page, screen }));
}
