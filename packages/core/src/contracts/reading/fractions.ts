import { z } from "zod";
import { text } from "../fields";

const partition = z.object({
  selected: z.int().nonnegative(),
  total: z.int().positive(),
  caption: text,
});

const bounds = { path: ["selected"], message: "A seleção excede o total de partes." };

export const fractionModelDtoSchema = partition
  .extend({ equivalent: partition.refine(withinTotal, bounds).optional() })
  .refine(withinTotal, bounds);

export type FractionModelDto = z.infer<typeof fractionModelDtoSchema>;

function withinTotal(fraction: z.infer<typeof partition>) {
  return fraction.selected <= fraction.total;
}
