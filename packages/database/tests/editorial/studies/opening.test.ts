import { expect, test } from "bun:test";
import { openingPlan } from "../../../src";

const order = {
  start: 0,
  order: [0, 1],
  before: "1".repeat(64),
  after: "2".repeat(64),
};

test("valida os planos originais e mantém a marca de revisão booleana", () => {
  expect(openingPlan.parse(order)).toEqual(order);
  const revised = { ...order, revised: true as const };
  expect(openingPlan.parse(revised)).toEqual(revised);
  expect(openingPlan.safeParse({ ...order, revised: "true" }).success).toBe(false);
});
