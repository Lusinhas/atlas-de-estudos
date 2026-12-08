import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import type { Mode } from "~/features/reading/modes";
import {
  lockedNote,
  type Part,
  type StageFacts,
  stages,
  summary,
  Trail,
} from "~/features/reading/trail";

const path = "/aulas/matematica/unidades";
const modes: Mode[] = ["teoria", "exemplos", "exercicios", "rapida"];
const sections: Part[] = [
  { id: "introducao", title: "Introdução", minutes: 1, status: "read" },
  { id: "ler", title: "Ler a escala", minutes: 1, status: "current" },
  { id: "resumo", title: "Resumo", minutes: 1, status: "open" },
];

function list(change: Partial<StageFacts> = {}) {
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

function trail(change: Partial<StageFacts> = {}, mode: Mode = "teoria") {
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

test("a trilha mostra cada etapa com número, nome, estado e progresso", () => {
  const html = trail({ sections: { done: 2, total: 4 } });

  expect(html).toContain("<h2");
  expect(html).toContain(">Etapas da aula</h2>");
  expect(html).toContain(`<a href="${path}" aria-current="step">`);
  expect(html).toContain(
    '<span class="arrive">Em andamento</span><span class="arrive">2 de 4 seções</span>',
  );
  expect(html).toContain('<span class="arrive">1 exemplo resolvido</span>');
  expect(html).toContain(
    '<span class="arrive">Verificação</span><span class="arrive">3 questões</span>',
  );
  expect(html).toContain(`href="${path}?modo=exercicios"`);
  expect(html).toContain(
    '<span class="st-trail-short" aria-hidden="true">Rápida</span>',
  );
});

test("a Aula rápida bloqueada explica o motivo na própria etapa", () => {
  const html = trail({ complete: true });

  expect(html).toContain('<li data-mode="rapida" data-state="locked">');
  expect(html).toContain('<span class="arrive">Libera após a verificação</span>');
  expect(html).toContain(lockedNote);
  expect(html).toContain(
    '<li data-mode="teoria" data-state="done" data-current="true">',
  );
});

test("as seções da teoria mostram a leitura, a posição atual e o tempo", () => {
  const html = trail();

  expect(html).toContain('<div class="st-trail-parts" data-open="true">');
  expect(html).toContain('aria-label="Introdução, 1 min, lida"');
  expect(html).toContain('aria-current="location" aria-label="Ler a escala, 1 min"');
  expect(html).toContain('<li data-status="open"><a href="#resumo"');
});

test("as seções de uma etapa fechada ficam recolhidas e inertes", () => {
  const html = trail({}, "exemplos");

  expect(html).toContain('<div class="st-trail-parts" inert="">');
  expect(html).not.toContain("data-open");
  expect(html).toContain(`<a href="${path}?modo=exemplos" aria-current="step">`);
});

test("o resumo tira a contagem e a porcentagem das etapas concluídas", () => {
  expect(summary(list({ sections: { done: 2, total: 4 } }))).toEqual({
    done: 0,
    total: 4,
    value: 0,
  });
  expect(summary(list({ complete: true }))).toEqual({
    done: 2,
    total: 4,
    value: 0.5,
  });
  expect(summary(list({ complete: true, approved: true })).value).toBe(1);
});

test("a trilha mostra o número de etapas e a porcentagem da mesma medida", () => {
  const html = trail({ complete: true });

  expect(html).toContain('<span class="arrive">2 de 4 etapas</span>');
  expect(html).toContain('<span class="arrive">50%</span>');
});

test("a verificação em andamento mostra quantas questões já foram respondidas", () => {
  const practice = list({ answers: { done: 1, total: 3 } })[2];

  expect(practice.status).toEqual(["Em andamento", "1 de 3 respondidas"]);
  expect(practice.value).toBeCloseTo(1 / 3);
  expect(list({ approved: true })[2].status).toEqual(["Verificação aprovada"]);
});

test("sem verificação publicada, os exercícios viram prática", () => {
  expect(list({ missing: true })[2]).toMatchObject({
    state: "open",
    status: ["Prática"],
  });
  expect(list({ missing: true, complete: true })[2].state).toBe("done");
});
