import assert from "node:assert/strict";

import { type Client, error, json } from "../client.ts";
import type { Entry, RecordHeaders, Request } from "./records.ts";

export async function review(
  api: Client,
  request: Request,
  examId: string,
  headers: RecordHeaders,
) {
  const draft = await json<Entry>(
    await request("questions", "POST", {
      examId,
      number: 1,
      code: "COD-2026",
      statement: "Leia o enunciado editorial.",
      answer: "B",
      choices: [
        { letter: "A", content: "Primeira resposta" },
        { letter: "B", content: "Segunda resposta" },
      ],
    }),
    201,
  );
  assert.equal(draft.metadata?.transcription.status, "pending");
  assert.deepEqual(
    draft.choices?.map((choice) => choice.letter),
    ["A", "B"],
  );
  await error(await api(`/api/questions/${draft.id}`), 409);
  const question = `questions/${draft.id}`;
  const verified = await json<Entry>(
    await request(question, "PUT", {
      revision: draft.revision,
      transcriptionStatus: "verified",
    }),
  );
  assert.equal(verified.metadata?.transcription.status, "verified");
  assert.equal((await api(`/api/questions/${draft.id}`)).status, 200);

  const pending = await json<Entry>(
    await request(question, "PUT", {
      revision: verified.revision,
      statement: "Mudança a revisar.",
      transcriptionStatus: "verified",
    }),
  );
  assert.equal(pending.metadata?.transcription.status, "pending");
  assert.deepEqual(pending.statement, [
    { type: "paragraph", text: "Mudança a revisar." },
  ]);
  await error(await api(`/api/questions/${draft.id}`), 409);

  const raced = await Promise.all(
    ["C", "D"].map((letter) =>
      request(question, "PUT", {
        revision: pending.revision,
        answer: letter,
        choices: [
          { letter: "A", content: "Comum" },
          { letter, content: "Nova opção" },
        ],
      }),
    ),
  );
  assert.deepEqual(raced.map((response) => response.status).sort(), [200, 409]);
  const current = await json<Entry>(await api(`/api/admin/${question}`, { headers }));
  const successful = raced.find((response) => response.ok);
  assert.ok(successful);
  const winner = await json<Entry>(successful);

  assert.deepEqual(current.choices, winner.choices);
  assert.equal(current.choices?.length, 2);
  assert.equal(current.answer, winner.answer);
  assert.equal(current.answer, current.choices?.[1]?.letter);

  const edited = await json<Entry & { code: string | null; kind: string }>(
    await request(question, "PUT", {
      revision: current.revision,
      code: null,
      kind: "discursiva",
      transcriptionStatus: "verified",
    }),
  );
  assert.equal(edited.code, null);
  assert.equal(edited.kind, "discursiva");
  assert.equal(edited.metadata?.transcription.status, "pending");
}
