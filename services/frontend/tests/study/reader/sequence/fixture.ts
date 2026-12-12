import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import type { Reading } from "~/features/lesson/publication";
import { Sequence } from "~/features/reader/sequence";

export const lesson = {
  id: "mapa",
  slug: "mapa",
  urlSlug: "mapa",
  title: "Interpretar um mapa",
  courseSlug: "geografia",
  readingMinutes: 4,
};

export function view(data: Reading, strategy = false, quick = false) {
  return renderToStaticMarkup(createElement(Sequence, { data, strategy, quick }));
}
