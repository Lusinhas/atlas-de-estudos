import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { captureProse, ProseRecord, ProseRecorder } from "~/features/lesson/prose";
import type { Block, Reading } from "~/features/lesson/publication";
import { Theory } from "~/features/lesson/sections";

const opening = /<div class="rich" data-prose="(\d+)">/g;
const tag = /<div\b|<\/div>/g;
const hoisted = /^(<link [^>]*\/>)+/;

export function reading(content: Block[], study: Reading["study"] = {}): Reading {
  const lesson = {
    id: "aula",
    title: "Razões",
    slug: "matematica--razoes",
    urlSlug: "razoes",
    readingMinutes: 6,
    content,
  };

  return { lesson, study } as Reading;
}

export function serve(data: Reading) {
  const record = new ProseRecord();
  const tree = createElement(Theory, { data });
  const markup = renderToStaticMarkup(
    createElement(ProseRecorder, { value: record }, tree),
  );
  const html = markup.replace(hoisted, "");
  const state = JSON.stringify(data, (_, value) => record.swap(value));

  return { html, state, stripped: JSON.parse(state) as Reading };
}

export function hydrate(html: string, stripped: Reading) {
  const elements = [...html.matchAll(opening)].map((match) => ({
    dataset: { prose: match[1] },
    innerHTML: inner(html, (match.index ?? 0) + match[0].length),
  }));
  const root = { querySelectorAll: () => elements };

  captureProse(root as unknown as ParentNode);

  const markup = renderToStaticMarkup(createElement(Theory, { data: stripped }));

  return markup.replace(hoisted, "");
}

function inner(html: string, start: number) {
  let depth = 1;

  tag.lastIndex = start;

  for (let match = tag.exec(html); match; match = tag.exec(html)) {
    depth += match[0] === "</div>" ? -1 : 1;

    if (depth === 0) {
      return html.slice(start, match.index);
    }
  }

  throw new Error("O bloco estático não fecha.");
}
