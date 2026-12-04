import { z } from "zod";

const point = z.number().nonnegative();
const box = z
  .tuple([point, point, point, point])
  .refine(
    ([x, y, right, bottom]) => right > x && bottom > y,
    "O recorte precisa ter largura e altura positivas.",
  );
const fragment = z.strictObject({
  page: z.number().int().positive(),
  box,
  owners: z.array(z.string().min(1)).nonempty(),
});

export const reviewedRegions = z.strictObject({
  sha256: z.string().regex(/^[a-f0-9]{64}$/u),
  regions: z.array(fragment).nonempty(),
});

export type ReviewedRegions = z.infer<typeof reviewedRegions>;
