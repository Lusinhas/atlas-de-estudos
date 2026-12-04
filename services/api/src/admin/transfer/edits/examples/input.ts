import { bankExamples } from "@atlas/db";
import { z } from "zod";
import { invalid } from "../../../../runtime";

const signature = z.string().regex(/^[a-f0-9]{64}$/u);
const revision = z.strictObject({
  before: signature,
  previous: signature.optional(),
  items: bankExamples,
});

export type ExampleEdit = z.infer<typeof revision>;

export function parseExamples(value: unknown) {
  if (value === undefined) {
    return;
  }

  const result = revision.safeParse(value);

  if (!result.success) {
    invalid("Revisão de exemplos inválida.");
  }

  return result.data;
}
