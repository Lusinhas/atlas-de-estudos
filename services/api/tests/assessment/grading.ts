import { assessmentResultDtoSchema, type LessonAssessmentDto } from "@atlas/core";
import { type Client, confirm } from "../fixtures";

export async function grading(client: Client, form: LessonAssessmentDto) {
  const path = `afericoes/${form.lessonId}`;
  const correct = ["C", "A", "B"];
  const wrong = ["D", "B", "A"];

  for (const score of [0, 1, 2, 3]) {
    const answers = form.items.map(({ id }, i) => ({
      id,
      choice: (i < score ? correct : wrong)[i],
    }));

    const raw = await client.json(path, "POST", { version: form.version, answers });
    const result = assessmentResultDtoSchema.parse(raw);

    confirm(result.correct === score && result.passed === score >= 2, "Limiar 2/3");

    if (result.passed) {
      confirm(result.items[1]?.explanation, "Justificativa após aprovação");
      confirm(
        result.items.every((q, i) => q.answer === correct[i]),
        "Gabaritos",
      );
    } else {
      confirm(
        JSON.stringify(raw.items) === JSON.stringify(result.items),
        "Reprovação retorna exatamente id e correct por item",
      );
    }
  }
}

export async function invalidAnswers(client: Client, form: LessonAssessmentDto) {
  const path = `afericoes/${form.lessonId}`;
  const answers = form.items.map(({ id }) => ({ id, choice: "A" }));
  const { version } = form;

  for (const head of [{ id: "1", choice: "B" }, { id: "4", choice: "A" }, answers[1]]) {
    await client.json(
      path,
      "POST",
      { version, answers: [head, ...answers.slice(1)] },
      400,
    );
  }

  await client.json(path, "POST", { version, answers: answers.slice(1) }, 400);
  await client.json(path, "POST", { version: "0".repeat(64), answers }, 409);
}
