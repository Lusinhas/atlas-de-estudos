import { z } from "zod";
import { type BlockActivity, block } from "../metadata";
import {
  callout,
  divider,
  figure,
  formula,
  heading,
  list,
  paragraph,
  quote,
  source,
  table,
} from "./elements";
import { withinDepth } from "./limits";

const leaves = [
  paragraph,
  heading,
  quote,
  list,
  table,
  figure,
  formula,
  source,
  callout,
  divider,
] as const;
export type ContentBlock = z.infer<(typeof leaves)[number]> | SubitemsBlock;
export type SubitemsBlock = {
  type: "subitems";
  activity?: BlockActivity;
  items: { label: string; blocks: ContentBlock[] }[];
};

const nested: z.ZodType<ContentBlock> = z.lazy(() => union);
const subitems = block.extend({
  type: z.literal("subitems"),
  items: z
    .object({
      label: z.string().min(1).max(8),
      blocks: nested.array().min(1).max(40),
    })
    .array()
    .min(1)
    .max(30),
});
const union = z.discriminatedUnion("type", [...leaves, subitems]);

export const contentBlockSchema = z
  .unknown()
  .refine(withinDepth, "Estrutura de conteúdo excessiva.")
  .pipe(nested);
export const contentSchema = contentBlockSchema.array().max(500);
