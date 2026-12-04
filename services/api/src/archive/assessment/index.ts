import { assessmentSubmissionDtoSchema } from "@atlas/core";
import { body, type Context, invalid, json, missing } from "../../runtime";
import { LessonAssessment } from "./instrument";

export async function assess(ctx: Context) {
  const id = ctx.path[1];
  const method = ctx.request.method;

  if (!id || ctx.path.length !== 2 || !["GET", "POST"].includes(method)) {
    missing();
  }

  if (method === "GET") {
    const test = await LessonAssessment.read(ctx.env.DB, id);

    return json(test.questions());
  }

  const response = assessmentSubmissionDtoSchema.safeParse(
    await body(ctx.request, 4096),
  );

  if (!response.success) {
    invalid("Envie as três respostas da aferição.");
  }

  const test = await LessonAssessment.read(ctx.env.DB, id, true);

  return json(test.grade(response.data));
}
