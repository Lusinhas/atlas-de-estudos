import { formulaRelationDtoSchema } from "@atlas/core";
import { z } from "zod";
import { toTex } from "./expression";

const expression = z.unknown().transform((input, context) => {
  try {
    return toTex(input);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Expressão inválida.";
    context.addIssue({ code: "custom", message });

    return z.NEVER;
  }
});

export const archivedRelation = formulaRelationDtoSchema
  .omit({ tex: true })
  .extend({ expression })
  .transform(({ expression: tex, ...description }) => ({
    ...description,
    tex,
  }));
