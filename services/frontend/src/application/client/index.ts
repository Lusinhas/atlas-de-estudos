import { createElement } from "react";
import { hydrateRoot } from "react-dom/client";
import type { Snapshot } from "~/application/routing";
import { Atlas } from "./app";
import { entryMotion } from "./motion";
import "~/ui/styles";
import "~/features/home/styles";
import "~/features/search/styles";
import "~/features/editor/styles";

const payload = document.getElementById("atlas-state");
const root = document.getElementById("atlas");

if (payload?.textContent && root) {
  const page: Snapshot = JSON.parse(payload.textContent);
  entryMotion();
  hydrateRoot(root, createElement(Atlas, { page }));
}
