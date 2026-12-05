import { createElement } from "react";
import { hydrateRoot } from "react-dom/client";
import type { Snapshot } from "../routing";
import { Atlas } from "./app";
import "../../ui/styles";
import "../../features/home/styles";
import "../../features/search/styles";
import "../../features/editor/styles";

const payload = document.getElementById("atlas-state");
const root = document.getElementById("atlas");

if (payload?.textContent && root) {
  const page: Snapshot = JSON.parse(payload.textContent);
  hydrateRoot(root, createElement(Atlas, { page }));
}
