import { assessment } from "@atlas/db";
import { z } from "zod";
import {
  body,
  type Context,
  digest,
  Failure,
  invalid,
  json,
  missing,
} from "../../runtime";
import { revision } from "../transfer/volumes/planning/revision";
import { current, save } from "./storage";

const update = z.strictObject({
  version: z
    .string()
    .regex(/^[a-f0-9]{64}$/u)
    .nullable(),
  items: assessment,
});

export async function editAssessment(ctx: Context, user: string, id: string) {
  const method = ctx.request.method;

  if (!["GET", "PUT"].includes(method)) {
    missing();
  }

  const db = ctx.env.DB;
  const cursor = method === "PUT" ? await revision(db) : null;
  const raw = await current(db, id);
  const value = raw ? assessment.parse(JSON.parse(raw)) : null;
  const version = value ? await digest(JSON.stringify(value)) : null;

  if (method === "GET") {
    return json({ lessonId: id, version, items: value });
  }

  const input = update.safeParse(await body(ctx.request, 192_000));

  if (!input.success) {
    invalid("Informe a versão e três questões válidas para esta aula.");
  }

  if (!cursor || version !== input.data.version) {
    throw new Failure(409, "ASSESSMENT_CHANGED", "A aferição já foi alterada.");
  }

  await save(ctx, user, id, cursor, input.data.items);

  return json({
    lessonId: id,
    version: await digest(JSON.stringify(input.data.items)),
    items: input.data.items,
  });
}
