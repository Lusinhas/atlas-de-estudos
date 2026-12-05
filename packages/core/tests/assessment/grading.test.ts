import { expect, test } from "bun:test";
import {
  type AssessmentSubmissionDto,
  assessmentResultDtoSchema,
  assessmentSubmissionDtoSchema,
} from "../../src";
import { bank, check, lessonId, reading, version } from "./fixture";

const answers: AssessmentSubmissionDto["answers"] = [
  { id: bank.id, choice: "C" },
  { id: reading.id, choice: "A" },
  { id: check.id, choice: "A" },
];
const submission = { version, answers };

test("a submissão leva a versão e uma resposta por item", () => {
  expect(assessmentSubmissionDtoSchema.parse(submission)).toEqual(submission);

  const forged = assessmentSubmissionDtoSchema.safeParse({
    ...submission,
    passed: true,
  });
  expect(forged.success).toBe(false);

  for (const invalid of [
    answers.slice(1),
    [answers[0], answers[0], answers[2]],
    [answers[0], answers[1], { id: check.id, choice: "F" }],
  ]) {
    const result = assessmentSubmissionDtoSchema.safeParse({
      version,
      answers: invalid,
    });

    expect(result.success).toBe(false);
  }
});

test("uma tentativa reprovada remove o gabarito e a explicação de cada item", () => {
  for (const correct of [0, 1]) {
    const saved = previousResult(correct);
    const items = saved.items.map(({ id, correct }) => ({ id, correct }));
    const expected = { ...saved, passed: false as const, items };

    expect(assessmentResultDtoSchema.parse(saved)).toEqual(expected);
    expect(assessmentResultDtoSchema.parse(expected)).toEqual(expected);
  }
});

test("uma aprovação salva conserva o gabarito e as explicações disponíveis", () => {
  for (const correct of [2, 3]) {
    const saved = { ...previousResult(correct), passed: true as const };
    const items = saved.items.map(({ id, correct }) => ({ id, correct }));

    expect(assessmentResultDtoSchema.parse(saved)).toEqual(saved);
    expect(assessmentResultDtoSchema.safeParse({ ...saved, items }).success).toBe(
      false,
    );
  }
});

test("a aprovação e a contagem têm de concordar com os acertos individuais", () => {
  const saved = previousResult(2);

  expect(assessmentResultDtoSchema.safeParse({ ...saved, passed: false }).success).toBe(
    false,
  );
  expect(assessmentResultDtoSchema.safeParse({ ...saved, correct: 3 }).success).toBe(
    false,
  );
});

function previousResult(correct: number) {
  const items = answers.map(({ id }, index) => ({
    id,
    correct: index < correct,
    answer: "A" as const,
    ...(index === 0 ? { explanation: "Confira os dois membros." } : {}),
  }));

  return { lessonId, version, correct, total: 3 as const, passed: correct >= 2, items };
}
