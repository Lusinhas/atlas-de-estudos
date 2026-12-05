import assert from "node:assert/strict";

import { type Client, error, json } from "../scenarios/protocol/index.ts";
import { lessonAndEssay } from "./library.ts";
import { review } from "./review.ts";
import { transfer } from "./transfer.ts";

export type Entry = {
  id: string;
  revision: string;
  title?: string;
  statement?: unknown;
  answer?: string;
  choices?: { letter: string; content: unknown }[];
  publishedAt?: string;
  metadata?: { transcription: { status: string } };
};

export async function records(api: Client, headers: RecordHeaders) {
  const request: Request = (
    resource: string,
    method: "POST" | "PUT",
    body: object,
    auth = headers,
  ) =>
    api(`/api/admin/${resource}`, {
      method,
      headers: { ...auth, "content-type": "application/json" },
      body: JSON.stringify(body),
    });

  const exam = await json<Entry>(
    await request("exams", "POST", {
      title: "Prova editorial",
      institutionId: "test-school",
      year: 2026,
    }),
    201,
  );
  const changed = await json<Entry>(
    await request(`exams/${exam.id}`, "PUT", {
      revision: exam.revision,
      title: "Prova atualizada",
    }),
  );
  assert.equal(changed.title, "Prova atualizada");
  assert.notEqual(changed.revision, exam.revision);
  await error(
    await request(`exams/${exam.id}`, "PUT", {
      revision: exam.revision,
      title: "Revisão antiga",
    }),
    409,
  );

  await review(api, request, exam.id, headers);
  await lessonAndEssay(request, headers);
  await transfer(api, headers);
}

export type RecordHeaders = { cookie: string; origin: string; "x-csrf-token": string };
export type Request = (
  resource: string,
  method: "POST" | "PUT",
  body: object,
  auth?: RecordHeaders,
) => Promise<Response>;
