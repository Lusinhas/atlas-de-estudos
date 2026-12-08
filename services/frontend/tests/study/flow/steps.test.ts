import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { lockedNote, type Mode, Steps } from "~/features/reading/modes";

const modes: Mode[] = ["teoria", "exemplos", "exercicios", "rapida"];
const facts = { minutes: 4, examples: 1 };

function flow(state: { complete: boolean; approved: boolean }, mode: Mode = "teoria") {
  return renderToStaticMarkup(
    createElement(Steps, {
      mode,
      modes,
      change: () => {},
      path: "/aulas/matematica/unidades",
      state,
      facts,
      label: "Modos da aula",
    }),
  );
}

test("a sequência mostra cada modo como etapa com número, nome e estado", () => {
  const html = flow({ complete: false, approved: false });

  expect(html).toContain('<nav class="st-flow" aria-label="Modos da aula">');
  expect(html).toContain('<ol data-count="4">');
  expect(html).toContain(
    '<a data-mode="teoria" href="/aulas/matematica/unidades" aria-current="page">',
  );
  expect(html).toContain('href="/aulas/matematica/unidades?modo=exercicios"');
  expect(html).toContain("4 min de leitura");
  expect(html).toContain("1 exemplo");
  expect(html).toContain('<span class="st-flow-tail"> resolvidos</span>');
});

test("a Aula rápida bloqueada explica o motivo na etapa", () => {
  const html = flow({ complete: true, approved: false });

  expect(html).toContain('<li data-state="locked">');
  expect(html).toContain("Depois da verificação");
  expect(html).toContain(lockedNote);
  expect(html).toContain('<li data-state="done">');
  expect(html).toContain("Leitura concluída.");
});

test("a leitura e a verificação concluídas liberam a última etapa", () => {
  const html = flow({ complete: true, approved: true }, "rapida");

  expect(html.match(/data-state="done"/g)).toHaveLength(2);
  expect(html).not.toContain('data-state="locked"');
  expect(html).toContain("Liberada");
  expect(html).toContain("Verificação aprovada.");
  expect(html).toContain(
    'data-mode="rapida" href="/aulas/matematica/unidades?modo=rapida"',
  );
});
