import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import type { Reading } from "~/features/lesson/publication";
import { Ending, type Target } from "~/features/reader/completion";
import type { Mode } from "~/features/reader/modes";
import type { Progress } from "~/features/reader/progress";
import { type StageFacts, stages } from "~/features/reader/trail";

export const path = "/aulas/matematica/unidades";
export const lesson = {
  id: "unidades",
  slug: "unidades",
  urlSlug: "unidades",
  title: "Unidades do desenho",
  readingMinutes: 4,
  course: { slug: "matematica", title: "Matemática" },
};
export const next = {
  ...lesson,
  id: "medir",
  slug: "medir",
  urlSlug: "medir",
  title: "Medir",
};
export const data = { lesson, next, study: {} } as Reading;
export const modes: Mode[] = ["teoria", "exemplos", "exercicios", "rapida"];

export function progress(change: Partial<Progress> = {}): Progress {
  return {
    ready: true,
    member: true,
    unavailable: false,
    complete: false,
    approved: false,
    touched: false,
    version: "v1",
    missing: false,
    toggle: async () => {},
    approve: async () => false,
    ...change,
  };
}

export function list(change: Partial<StageFacts> = {}) {
  return stages(modes, {
    complete: false,
    approved: false,
    missing: false,
    minutes: 4,
    examples: 1,
    sections: { done: 0, total: 4 },
    ...change,
  });
}

export function ending(state: Progress, shortcut?: Target) {
  return renderToStaticMarkup(
    createElement(Ending, {
      progress: state,
      strategy: false,
      shortcut,
      change: () => {},
    }),
  );
}
