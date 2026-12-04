import { z } from "zod";

const text = z.string().trim().min(1);
const letters = ["A", "B", "C", "D", "E"] as const;
const source = z.strictObject({ sourceKey: text });
const choices = text
  .max(5_000)
  .array()
  .min(2)
  .max(5)
  .refine((values) => new Set(values).size === values.length);
const local = z
  .strictObject({
    prompt: text.max(20_000),
    choices,
    answer: z.enum(letters),
    explanation: text.max(20_000),
  })
  .refine((item) => letters.indexOf(item.answer) < item.choices.length);
const item = z.union([source, local]);

export const assessment = item
  .array()
  .length(3)
  .refine((items) => {
    const keys = items.map((value) =>
      "sourceKey" in value ? `source:${value.sourceKey}` : `prompt:${value.prompt}`,
    );

    return new Set(keys).size === items.length;
  });

export type Assessment = z.infer<typeof assessment>;
