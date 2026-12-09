import { expect, test } from "bun:test";
import type { Reading } from "~/features/lesson/publication";
import {
  completionLabel,
  lessonTarget,
  stageTarget,
  targetLabel,
  verificationTarget,
} from "~/features/reader/completion";
import { data, list, path, progress } from "./fixture";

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
