import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  completionLabel,
  Ending,
  lessonTarget,
  stageTarget,
  type Target,
  targetLabel,
  verificationTarget,
} from "~/features/reading/completion";
import type { Mode } from "~/features/reading/modes";
import type { Progress } from "~/features/reading/progress";
import type { Reading } from "~/features/reading/publication";
import { type StageFacts, stages } from "~/features/reading/trail";

const path = "/aulas/matematica/unidades";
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
const modes: Mode[] = ["teoria", "exemplos", "exercicios", "rapida"];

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

test("o rodapé leva à próxima etapa liberada e, no fim, à próxima aula", () => {
  expect(stageTarget(data, list(), "teoria")).toEqual({
    lead: "Próxima etapa",
    name: "Exemplos",
    href: `${path}?modo=exemplos`,
    mode: "exemplos",
  });
  expect(targetLabel(stageTarget(data, list(), "exercicios"))).toBe(
    "Próxima aula: Medir",
  );

  const open = list({ complete: true, approved: true });

  expect(stageTarget(data, open, "exercicios").name).toBe("Aula rápida");
  expect(stageTarget(data, open, "rapida")).toEqual({
    lead: "Próxima aula",
    name: "Medir",
    href: "/aulas/matematica/medir",
  });
});

test("sem próxima aula, o rodapé abre o treino da etapa ou o curso", () => {
  const alone = { ...data, next: undefined };
  const stage = { slug: "medicao", title: "Medição", trackSlug: "matematica" };

  expect(lessonTarget(alone)).toEqual({
    lead: "Ver aulas do curso",
    href: "/aulas/matematica",
  });
  expect(lessonTarget({ ...alone, stage } as Reading)).toEqual({
    lead: "Abrir treino da etapa",
    href: "/treinos/matematica?etapa=medicao",
  });
});

test("o atalho da verificação abre os exercícios na verificação", () => {
  expect(verificationTarget(path)).toEqual({
    lead: "Fazer a verificação",
    href: `${path}?modo=exercicios#verificacao`,
    mode: "exercicios",
    anchor: "verificacao",
  });
});

test("a conclusão se chama Concluir sem verificar enquanto a verificação espera", () => {
  expect(completionLabel(progress(), false)).toBe("Concluir sem verificar");
  expect(completionLabel(progress({ version: "" }), false)).toBe("Concluir aula");
  expect(completionLabel(progress({ approved: true }), true)).toBe(
    "Concluir estratégia",
  );
});

test("o bloco Ao terminar a leitura resume a leitura e a verificação numa frase", () => {
  const html = ending(progress({ complete: true }));
  const sentence = html.indexOf(
    "Leitura registrada no seu caderno. Faça a verificação para liberar a Aula rápida.",
  );

  expect(sentence).toBeGreaterThan(html.indexOf("Ao terminar a leitura"));
  expect(html).not.toContain("st-status");
  expect(html).not.toContain("<dt>");
  expect(html).not.toContain("Pendente");
  expect(html).toContain('aria-pressed="true" aria-label="Concluída"');
  expect(html.indexOf("st-complete")).toBeGreaterThan(sentence);
});

test("a frase final diz o que a conta já registrou", () => {
  const plain = ending(progress({ complete: true, version: "" }));
  const approved = ending(progress({ complete: true, approved: true }));

  expect(plain).toContain("Leitura registrada no seu caderno.</p>");
  expect(approved).toContain(
    "Leitura registrada e verificação aprovada. A Aula rápida está liberada.",
  );
});

test("a verificação pendente vira um atalho que não disputa o destaque do rodapé", () => {
  const html = ending(progress(), verificationTarget(path));

  expect(html).toContain("Responda às 3 questões da verificação.");
  expect(html).toContain('aria-label="Concluir sem verificar"');
  expect(html).toContain('class="button st-ending-shortcut"');
  expect(html).toContain("Fazer a verificação");
  expect(html).not.toContain("button primary");
});

test("o visitante vê o convite para entrar no lugar da conclusão", () => {
  const html = ending(progress({ member: false, ready: false }));

  expect(html).toContain("Entre para guardar seu progresso no caderno.");
  expect(html).toContain("Entrar</a>");
  expect(html).not.toContain("st-complete");
  expect(html).not.toContain("<dt>");
});

function ending(state: Progress, shortcut?: Target) {
  return renderToStaticMarkup(
    createElement(Ending, {
      progress: state,
      strategy: false,
      shortcut,
      change: () => {},
    }),
  );
}
