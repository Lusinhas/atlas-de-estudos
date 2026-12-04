import { randomUUID } from "node:crypto";
import type { AssetDto, LessonDetailDto, QuestionDetailDto } from "@atlas/core";
import { type APIRequestContext, expect } from "@playwright/test";

import { lesson } from "../study";

export const questionId = "14028d21-9d06-45ae-8711-70e37034b9c5";

export async function packet(request: APIRequestContext) {
  const [reading, exam] = await Promise.all([
    request.get(`/api${lesson}`),
    request.get(`/api/questoes/${questionId}`),
  ]);
  expect(reading.ok()).toBe(true);
  expect(exam.ok()).toBe(true);

  const detail: LessonDetailDto = await reading.json();
  const original: QuestionDetailDto = await exam.json();
  const prepared = readingWithFigure(detail);

  return { lesson: prepared.detail, questions: practiceSet(original, prepared.figure) };
}

function readingWithFigure(detail: LessonDetailDto) {
  const originalFigure = detail.assets.find(
    (asset) => asset.key === "media/escala.svg",
  );

  if (!originalFigure) {
    throw new Error("A figura da escala está ausente na aula da fixture.");
  }

  const figure = { ...originalFigure, id: randomUUID() };
  const content = detail.lesson.content.map((block) =>
    block.type === "figure" && block.asset.assetId === originalFigure.id
      ? { ...block, asset: { ...block.asset, assetId: figure.id } }
      : block,
  );
  const study = detail.study && {
    ...detail.study,
    examples: [],
    bankExamples: [],
    application: null,
  };

  return {
    figure,
    detail: {
      ...detail,
      study,
      assets: [figure],
      lesson: { ...detail.lesson, content },
    },
  };
}

function practiceSet(original: QuestionDetailDto, figure: AssetDto) {
  const question: QuestionDetailDto = {
    ...original,
    exam: { ...original.exam, id: randomUUID() },
    choices: original.choices.map((choice) => ({
      ...choice,
      id: randomUUID(),
      asset: choice.letter === "A" ? figure : choice.asset,
    })),
    statement: [
      ...original.statement,
      {
        type: "figure",
        layout: "inline",
        asset: { assetId: figure.id, alt: "Escala usada no enunciado" },
      },
    ],
  };

  return [
    question,
    ...Array.from({ length: 4 }, (_, index) => ({
      ...question,
      id: randomUUID(),
      number: index + 2,
    })),
  ];
}
