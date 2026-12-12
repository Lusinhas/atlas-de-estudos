import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import type { Mode } from "~/features/reader/modes";
import { type Part, type StageFacts, stages, Trail } from "~/features/reader/trail";

export const path = "/aulas/matematica/unidades";
export const modes: Mode[] = ["teoria", "exemplos", "exercicios", "rapida"];
export const sections: Part[] = [
  { id: "introducao", title: "Introdução", minutes: 1, status: "read" },
  { id: "ler", title: "Ler a escala", minutes: 1, status: "current" },
  { id: "resumo", title: "Resumo", minutes: 1, status: "open" },
];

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

export function trail(change: Partial<StageFacts> = {}, mode: Mode = "teoria") {
  return renderToStaticMarkup(
    createElement(Trail, {
      label: "Etapas da aula",
      stages: list(change),
      parts: { teoria: sections },
      mode,
      path,
      change: () => {},
    }),
  );
}
