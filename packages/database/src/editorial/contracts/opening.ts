import { z } from "zod";

const checksum = z.string().regex(/^[a-f0-9]{64}$/u);
const shape = z.object({
  start: z.int().nonnegative(),
  order: z.int().min(-1).array().min(2),
  before: checksum,
  after: checksum,
  heading: z.string().min(1).optional(),
  revised: z.literal(true).optional(),
});

export type OpeningPlan = z.infer<typeof shape>;
export const openingPlan = shape.refine(validOrder, "Ordem de leitura inválida.");

function validOrder({ order, heading }: OpeningPlan): boolean {
  const insert = Number(heading !== undefined);
  const indices = new Set(order);

  return (
    (!insert || order[0] === -1) &&
    indices.size === order.length &&
    order.every((offset) => offset >= -insert && offset < order.length - insert)
  );
}
