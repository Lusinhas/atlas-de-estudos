import assert from "node:assert/strict";

import { type Client, json } from "../protocol/index.ts";

type Item = { id: string };

export async function assessment(api: Client) {
  const path = "/api/assessments/test-lesson";
  const result = await json<{ items: Item[]; version: string }>(await api(path));
  assert.deepEqual(
    result.items.map(({ id }) => id),
    ["1", "2", "3"],
  );
  assert.ok(result.items.every((item) => !Object.hasOwn(item, "answer")));

  const answers = ["A", "B", "A"].map((choice, index) => ({
    id: String(index + 1),
    choice,
  }));
  const response = await api(path, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ version: result.version, answers }),
  });
  const { correct, total, passed } = await json<{
    correct: number;
    total: number;
    passed: boolean;
  }>(response);
  assert.deepEqual({ correct, total, passed }, { correct: 3, total: 3, passed: true });
}
