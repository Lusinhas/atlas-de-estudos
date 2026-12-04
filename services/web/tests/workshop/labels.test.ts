import { expect, test } from "bun:test";
import type { Chapter } from "../../src/pages/learn/reader/structure";
import {
  exerciseSignature,
  presentExercises,
} from "../../src/pages/learn/reader/workshop";

const prompt: Chapter = {
  id: "frase",
  kind: "chapter",
  title: "sujeito",
  level: 2,
  style: "exercise",
  blocks: [{ type: "paragraph", role: "question", text: "Quem pinta o muro?" }],
};

test("o catálogo dá um título à atividade original e respeita o título depois de editado", () => {
  const labels = {
    frase: {
      from: "sujeito",
      title: "Quem pinta e o que é pintado",
      kind: "advanced" as const,
    },
  };
  const renamed = { ...prompt, title: "A voz de quem conta" };
  const [current] = presentExercises([prompt], labels);
  const [edited] = presentExercises([renamed], labels);

  expect(current).toMatchObject({
    id: "frase",
    title: "sujeito",
    activity: { title: labels.frase.title, kind: "advanced" },
  });
  expect(edited).toMatchObject({
    title: renamed.title,
    activity: { title: renamed.title, kind: "practice" },
  });
});

test("as práticas precedem os aprofundamentos e a classificação usa marcação editorial", () => {
  const challenge = { ...prompt, id: "desafio", title: "Problema de aprofundamento" };
  const ordinary = {
    ...prompt,
    id: "nova",
    title: "Pratique",
    theoryAnchor: "exemplo",
  };
  const source = {
    ...prompt,
    id: "exemplo",
    title: "Duas versões da mesma cena",
    style: "example" as const,
  };
  const rows = presentExercises([challenge, ordinary], {}, [source]);
  expect(rows.map((p) => p.id)).toEqual(["nova", "desafio"]);
  expect(rows[0]).toMatchObject({
    activity: { kind: "practice", title: source.title },
  });
  expect(rows[1]).toMatchObject({
    activity: { kind: "advanced", title: "Aprofundamento 1" },
  });
  expect(presentExercises([ordinary])[0]).toMatchObject({
    activity: { title: "Prática 1" },
  });
});

test("o título nativo explícito é preservado sem uma substituição vinculada à origem", () => {
  const part = {
    ...prompt,
    exerciseTitle: "Como distinguir as vozes",
    title: "Exercício · Como distinguir as vozes",
  };
  expect(
    presentExercises([part], { frase: { title: "Título legado" } })[0],
  ).toMatchObject({ activity: { title: part.exerciseTitle } });
  expect(
    presentExercises([{ ...prompt, title: undefined }], {
      frase: { from: "", title: "Ler o aviso" },
    })[0],
  ).toMatchObject({ activity: { title: "Ler o aviso" } });
});

test("uma edição só na pergunta invalida o nome e a categoria sugeridos", () => {
  const question = { ...prompt, title: "Primeiro exercício" };
  const original: Chapter = {
    ...question,
    solutionFrom: 1,
    blocks: [
      ...question.blocks,
      { type: "paragraph", role: "body", text: "Os amigos." },
    ],
  };
  const signature = exerciseSignature(original);
  const labels = {
    frase: {
      from: question.title,
      prompt: signature,
      title: "Quem pinta a parede",
      kind: "advanced" as const,
    },
  };
  const changed: Chapter = {
    ...original,
    blocks: [
      { type: "paragraph", role: "question", text: "Onde termina o caminho?" },
      ...original.blocks.slice(1),
    ],
  };
  const correction: Chapter = {
    ...original,
    blocks: [
      ...question.blocks,
      { type: "paragraph", role: "body", text: "Os dois amigos." },
    ],
  };

  expect(signature).toBe(exerciseSignature(question));
  expect(exerciseSignature(correction)).toBe(signature);
  expect(presentExercises([correction], labels)[0]).toMatchObject({
    activity: { title: "Quem pinta a parede", kind: "advanced" },
  });
  expect(presentExercises([changed], labels)[0]).toMatchObject({
    activity: { title: "Prática 1", kind: "practice" },
  });
});

test("a assinatura alternativa de tabela mantém o mesmo título e a mesma chave de anotação", () => {
  const signature = exerciseSignature(prompt);
  const [item] = presentExercises([{ ...prompt, answerKey: "minha-resposta" }], {
    frase: {
      from: prompt.title,
      prompt: "versao-original",
      aliases: [signature],
      title: "Comparar as medidas",
    },
  });
  expect(item).toMatchObject({
    id: prompt.id,
    answerKey: "minha-resposta",
    activity: { title: "Comparar as medidas" },
  });
});
