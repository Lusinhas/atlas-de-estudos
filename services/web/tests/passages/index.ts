import type { ContentBlock, LessonKind } from "@atlas/core";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { LessonBody, lessonViews, outline } from "../../src/pages/learn/reader";

export function renderTheory(blocks: ContentBlock[], kind: LessonKind) {
  const { teoria } = lessonViews(outline(blocks, undefined, kind));
  const html = renderToStaticMarkup(
    createElement(LessonBody, { parts: teoria, assets: [] }),
  );
  const list = html.match(/<ul class="lessonTopics">(.*?)<\/ul>/s)?.[1] ?? "";

  return { html, list };
}

export function body(text: string): ContentBlock {
  return { type: "paragraph", role: "body", text };
}

export function heading(text: string): ContentBlock {
  return { type: "heading", level: 3, text };
}
