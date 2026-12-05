import assert from "node:assert/strict";

import { type Client, error, json } from "../protocol/index.ts";

type Draw = { id: string; revision: string };
type Detail = Draw & { statement: unknown; choices: { letter: string }[] };
type Grade = {
  correct: number;
  incorrect: number;
  omitted: number;
  changed: number;
  items: { status: string; answer: string | null }[];
};

const path = "/api/simulados";

export async function simulatedExam(api: Client, change: () => Promise<void>) {
  const filter = "?banca=escola-simulado";
  const draw = await json<{ items: Draw[] }>(
    await api(`${path}${filter}&quantidade=1`),
  );
  const allEligible = await json<{ items: Draw[] }>(
    await api(`${path}${filter}&quantidade=10`),
  );

  assert.deepEqual(
    draw.items.map(({ id }) => id),
    ["sim-free"],
  );
  assert.deepEqual(allEligible.items, draw.items);
  for (const id of [
    "sim-reserved",
    "sim-annulled",
    "sim-transcription-annulled",
    "sim-disputed",
    "sim-transcription-disputed",
  ]) {
    await error(await api(`${path}/${id}`), 404);
  }

  const { id, revision } = draw.items[0];
  const item = await json<Detail>(await api(`${path}/${id}`));
  assert.ok(revision);
  assert.equal(item.revision, revision);
  assert.ok(Array.isArray(item.statement));
  assert.deepEqual(
    item.choices.map(({ letter }) => letter),
    ["A", "B"],
  );
  assert.ok(!Object.hasOwn(item, "answer") && !Object.hasOwn(item, "solution"));

  await grading(api, { id, revision }, change);
}

async function grading(api: Client, item: Draw, change: () => Promise<void>) {
  const submit = async (choice: string | null) =>
    json<Grade>(
      await api(path, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ answers: [{ ...item, choice }] }),
      }),
    );

  const { correct, incorrect, omitted, changed } = await submit("A");
  assert.deepEqual(
    { correct, incorrect, omitted, changed },
    {
      correct: 1,
      incorrect: 0,
      omitted: 0,
      changed: 0,
    },
  );
  assert.equal((await submit(null)).omitted, 1);

  await change();
  const updated = await json<Detail>(await api(`${path}/${item.id}`));
  assert.notEqual(updated.revision, item.revision);

  const stale = await submit("A");
  assert.equal(stale.changed, 1);
  assert.equal(stale.correct, 0);
  assert.equal(stale.items[0].status, "changed");
  assert.equal(stale.items[0].answer, null);
}
