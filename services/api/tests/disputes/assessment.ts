import {
  type LessonAssessmentDto,
  lessonAssessmentDtoSchema,
  questionDetailDtoSchema,
} from "@atlas/core";

import { items } from "../assessment/fixture";
import { type Client, confirm } from "../fixtures";
import { surprise } from "../pilots/schemas";
import { preserved } from "./archive";
import { flag, placements } from "./flags";

export async function disputedAssessment(
  client: Client,
  form: LessonAssessmentDto,
  id: string,
) {
  const path = `afericoes/${form.lessonId}`;
  const editor = `admin/assessments/${form.lessonId}`;
  const { version } = await client.json(editor);
  const answers = form.items.map(({ id }) => ({ id, choice: "A" }));

  for (const [legacy, verified] of placements) {
    await flag(client, id, legacy, verified);
    const detail = await client.read(questionDetailDtoSchema, `questoes/${id}`);
    confirm(
      detail.answer === "C" && detail.metadata.keyDisputed === true,
      "A questão publica a letra oficial com sua contestação",
    );
    const plans = await client.read(surprise, "treinos-surpresa/fisica");
    confirm(!plans.items.some((item) => item.lessonId === form.lessonId), "Surpresa");

    await client.json(path, "GET", undefined, 404);
    await client.json(path, "POST", { version: form.version, answers }, 409);
    await client.json(editor, "PUT", { version, items }, 400);
  }

  await preserved(client, id, form.lessonId);
  await flag(client, id, false, false);
  const recovered = await client.read(lessonAssessmentDtoSchema, path);
  confirm(recovered.version === form.version, "Aferição retomada após retirar a marca");
}
