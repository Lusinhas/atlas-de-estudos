import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Closing, completionLabel, nextStep } from "~/features/reading/completion";
import type { Progress } from "~/features/reading/progress";
import type { Reading } from "~/features/reading/publication";

const lesson = {
  id: "unidades",
  slug: "unidades",
  urlSlug: "unidades",
  title: "Unidades do desenho",
  readingMinutes: 4,
  course: { slug: "matematica", title: "Matemática" },
};
const next = {
  ...lesson,
  id: "medir",
  slug: "medir",
  urlSlug: "medir",
  title: "Medir",
};
const data = { lesson, next, study: {} } as Reading;

function progress(change: Partial<Progress> = {}): Progress {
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

test("a verificação pendente é o próximo passo fora dos exercícios", () => {
  const pending = progress();

  expect(nextStep(data, pending, "teoria")).toEqual({
    label: "Fazer a verificação",
    href: "/aulas/matematica/unidades?modo=exercicios#verificacao",
    mode: "exercicios",
    anchor: "verificacao",
  });
  expect(nextStep(data, pending, "exercicios").label).toBe("Próxima aula: Medir");
  expect(nextStep(data, progress({ approved: true }), "teoria")).toEqual({
    label: "Próxima aula: Medir",
    href: "/aulas/matematica/medir",
  });
});

test("a conclusão se chama Concluir sem verificar enquanto a verificação espera", () => {
  expect(completionLabel(progress(), false)).toBe("Concluir sem verificar");
  expect(completionLabel(progress({ version: "" }), false)).toBe("Concluir aula");
  expect(completionLabel(progress({ approved: true }), true)).toBe(
    "Concluir estratégia",
  );
});

test("o bloco Ao terminar resume a leitura e a verificação antes das ações", () => {
  const html = finish(progress({ complete: true }), "teoria");
  const status = html.indexOf('class="facts plain st-status"');

  expect(status).toBeGreaterThan(html.indexOf("Ao terminar"));
  expect(html).toContain("<dt>Leitura</dt><dd>");
  expect(html).toContain("Concluída</dd>");
  expect(html).toContain("<dt>Verificação</dt><dd>Pendente</dd>");
  expect(html).toContain('aria-pressed="true" aria-label="Concluída"');
  expect(html).toContain('class="button primary st-next"');
  expect(html.indexOf("st-next")).toBeGreaterThan(html.indexOf("st-complete"));
});

test("nos exercícios com verificação pendente o próximo passo não disputa o destaque", () => {
  const html = finish(progress(), "exercicios");

  expect(html).toContain('aria-label="Concluir sem verificar"');
  expect(html).toContain('class="button st-next"');
  expect(html).not.toContain("button primary st-next");
});

test("o visitante vê o convite para entrar no lugar da conclusão", () => {
  const html = finish(progress({ member: false, ready: false }), "teoria");

  expect(html).toContain("Entre para guardar seu progresso no caderno.");
  expect(html).toContain("Entrar</a>");
  expect(html).not.toContain("st-complete");
  expect(html).not.toContain("<dt>Leitura</dt>");
});

function finish(state: Progress, mode: "teoria" | "exercicios") {
  const html = renderToStaticMarkup(
    createElement(Closing, {
      data,
      path: "/aulas/matematica/unidades",
      mode,
      progress: state,
      strategy: false,
      change: () => {},
    }),
  );

  return html.slice(html.indexOf('id="concluir"'));
}
