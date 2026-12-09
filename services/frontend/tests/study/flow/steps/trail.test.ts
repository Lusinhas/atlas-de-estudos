import { expect, test } from "bun:test";
import { lockedNote } from "~/features/reader/trail";
import { path, trail } from "./fixture";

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
