import { expect, test } from "bun:test";
import {
  openReview,
  readRevision,
  recordReview,
  removeEntry,
  scheduleReview,
  writeEntry,
} from "../../../src";
import { first, intercept } from "../../support";
import { day, studyScope } from "../support";

const scope = studyScope();

test("revisa a habilidade quando a questão de origem sai do catálogo atual", async () => {
  const clock = scope.clock();
  const source = crypto.randomUUID();
  const used = crypto.randomUUID();
  const answered = crypto.randomUUID();
  const available = crypto.randomUUID();
  let questions = [source, used];
  intercept(() => ({
    items: [{ skill: "fracoes", questions: questions.map((id) => ({ id })) }],
  }));

  await scheduleReview("fracoes", source);
  clock(2 * day);
  const earlier = first(await openReview());
  expect(earlier.questionId).toBe(used);
  await recordReview(earlier, "A", true);

  await writeEntry({
    collection: "answer",
    recordId: answered,
    value: { choice: "B" },
  });

  try {
    questions = [used, answered, available];
    clock(7 * day);

    expect(await openReview()).toMatchObject([
      { sourceId: source, skill: "fracoes", day: 7, questionId: available },
    ]);
  } finally {
    await removeEntry("answer", answered);
  }
});

test("agenda a revisão somente no caderno da oferta", async () => {
  const source = crypto.randomUUID();
  const key = `review:fracoes:${source}`;
  const previous = await readRevision("setting", key);

  await expect(scheduleReview("fracoes", source, crypto.randomUUID())).rejects.toThrow(
    "O caderno ativo mudou.",
  );
  expect((await readRevision("setting", key)).entry).toBeUndefined();

  await scheduleReview("fracoes", source, previous.owner ?? "local");
  expect((await readRevision("setting", key)).entry?.value).toMatchObject({
    sourceId: source,
  });
});
