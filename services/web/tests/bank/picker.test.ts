import { expect, test } from "bun:test";
import { nextDraw } from "../../src/pages/learn/study/examples/picker";

test("each source is drawn before another variant and every variant remains reachable", () => {
  const entries = ["A", "A", "B", "C", "C", "D"].map((sourceId) => ({ sourceId }));
  let history = [0];

  for (let index = 1; index < entries.length; index += 1) {
    history = nextDraw(entries, history, () => 0);
  }

  const drawn = history.map((index) => entries[index]?.sourceId);
  expect(new Set(drawn.slice(0, 4))).toEqual(new Set(["A", "B", "C", "D"]));
  expect(new Set(history).size).toBe(entries.length);

  const next = nextDraw(entries, history, () => 0.99);
  expect(next).toHaveLength(1);
  expect(entries[next[0] ?? -1]?.sourceId).not.toBe(drawn.at(-1));
});

test("two variants of a single source still alternate", () => {
  const entries = [{ sourceId: "B" }, { sourceId: "B" }];

  expect(nextDraw(entries, [0])).toEqual([0, 1]);
  expect(nextDraw(entries, [0, 1])).toEqual([0]);
});
