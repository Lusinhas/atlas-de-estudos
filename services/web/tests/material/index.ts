import type { ContentBlock } from "@atlas/core";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { Material } from "../../src/ui/material";

export function renderMaterial(...blocks: ContentBlock[]) {
  return renderBlocks(blocks);
}

export function renderBlocks(blocks: ContentBlock[], support = false) {
  return renderToStaticMarkup(createElement(Material, { blocks, support }));
}
