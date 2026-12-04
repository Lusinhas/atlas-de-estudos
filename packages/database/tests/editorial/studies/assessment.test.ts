import { expect, test } from "bun:test";
import { assessment, studyDocument } from "../../../src";
import { instrument } from "../examples";

const original = { examples: [], unit: null, guided: null, concept: null };
const [source, second, third] = instrument;
const local = {
  prompt: "Qual superfície produz reflexão regular?",
  choices: ["Um espelho plano", "Uma parede áspera"],
  answer: "A" as const,
  explanation: "A superfície lisa mantém paralelos os raios refletidos.",
};

test("preserva estudos antigos e agrega avaliações com itens locais ou do banco", () => {
  expect(studyDocument.parse(original).assessment).toBeUndefined();
  expect(assessment.parse(instrument)).toEqual(instrument);
  const authored = [local, ...instrument.slice(1)];
  expect(assessment.parse(authored)).toEqual(authored);
  const linked = ["prism", "mirror", "lamp"].map((sourceKey) => ({ sourceKey }));
  expect(assessment.parse(linked)).toEqual(linked);

  const doc = { ...original, assessment: authored, assessmentRevised: true };
  expect(studyDocument.parse(doc)).toMatchObject(doc);
  expect(studyDocument.safeParse({ ...doc, assessmentRevised: 1 }).success).toBe(false);
});

test("exige três itens distintos e separa referências de questões autorais", () => {
  for (const items of [
    [],
    [source, second],
    [...instrument, local],
    [source, { sourceKey: " prism " }, third],
    [local, { ...local, prompt: ` ${local.prompt}` }, source],
    [{ ...local, sourceKey: "prism" }, second, third],
    [{ sourceKey: " " }, second, third],
  ]) {
    expect(assessment.safeParse(items).success).toBe(false);
  }
});

test("confere enunciado, justificativa, opções e correspondência do gabarito", () => {
  for (const change of [
    { prompt: "" },
    { explanation: " " },
    { choices: ["uma"] },
    { choices: ["1", "2", "3", "4", "5", "6"] },
    { choices: ["igual", " igual "] },
    { choices: ["opção", " "] },
    { answer: "C" },
    { answer: "F" },
  ]) {
    const items = [{ ...local, ...change }, second, third];
    expect(assessment.safeParse(items).success).toBe(false);
  }
});
