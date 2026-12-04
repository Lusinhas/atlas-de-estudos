import { z } from "zod";

const anchorPattern = /^[A-Za-z0-9][A-Za-z0-9-]*$/u;
const anchor = z.string().max(120).regex(anchorPattern);
const activity = z
  .object({
    kind: z.enum(["example", "exercise"]),
    id: anchor,
    title: z.string().trim().min(1).max(200),
    appendTo: anchor.optional(),
    retain: z.literal(true).optional(),
  })
  .refine(({ retain, appendTo }) => !retain || appendTo !== undefined, {
    path: ["appendTo"],
    message: "O bloco preservado na origem precisa indicar a atividade de destino.",
  });

export type BlockActivity = z.infer<typeof activity>;
export const block = z.object({ activity: activity.optional() });
