import { expect, test } from "bun:test";
import { notebook, readSurprise, surpriseFor } from "../../../src";
import { studyScope } from "../support";
import { Receiver } from "./receiver";

studyScope();

test("o recibo sincronizado libera ambas as leituras sem rede", async () => {
  const course = "fisica";
  const active = {
    id: crypto.randomUUID(),
    lessonId: crypto.randomUUID(),
    title: "Luz",
    itemIds: ["1", "2", "3"],
    version: "v2",
    answers: {},
  };
  const items = active.itemIds.map((id) => ({
    id,
    correct: true,
    answer: "B",
  }));
  const proof = {
    course,
    lessonId: active.lessonId,
    version: active.version,
    items,
    correct: 3,
    total: 3,
    passed: true,
    cooldownUntil: Date.now() + 60_000,
  };
  const recordId = `surprise:${course}`;
  const key = `surprise-proof:${active.id}`;
  const sync = await Receiver.open();

  async function offline(expected: typeof active | null) {
    const before = sync.requests;
    sync.enabled = false;

    try {
      expect(await readSurprise(course)).toEqual(expected);
      expect(surpriseFor(notebook.read(), course)).toEqual(expected);
      expect(sync.requests).toBe(before);
    } finally {
      sync.enabled = true;
    }
  }

  try {
    await sync.pull(recordId, { active }, 1);
    await offline(null);
    await sync.pull(
      "lesson:luz",
      {
        completedAt: new Date().toISOString(),
        lessonId: active.lessonId,
        courseSlug: course,
      },
      1,
      "progress",
    );
    await offline(active);
    const completedAt = new Date().toISOString();
    await sync.pull("lesson:luz", null, 2, "progress", completedAt);
    await offline(null);
    await sync.pull(
      "lesson:luz",
      { completedAt, lessonId: active.lessonId, courseSlug: "quimica" },
      3,
      "progress",
    );
    await offline(null);
    await sync.pull(
      "lesson:luz",
      { completedAt, lessonId: active.lessonId, courseSlug: course },
      4,
      "progress",
    );
    await offline(active);
    await sync.pull(key, { ...proof, version: "v1" }, 1);
    await offline(active);
    await sync.pull(
      key,
      { ...proof, items: [...items.slice(0, 2), { ...items[2], id: "4" }] },
      2,
    );
    await offline(active);
    await sync.pull(key, proof, 3);
    await offline(null);
    await sync.pull(recordId, { active }, 2);
    await offline(null);
  } finally {
    await sync.close();
  }
});
