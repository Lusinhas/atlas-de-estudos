import assert from "node:assert/strict";

import { error, json } from "../scenarios/protocol/index.ts";
import type { Entry, RecordHeaders, Request } from "./records.ts";

export async function lessonAndEssay(request: Request, headers: RecordHeaders) {
  const lesson = await json<Entry>(
    await request("lessons", "POST", {
      moduleId: "test-module",
      slug: "aula-editorial",
      title: "Aula editorial",
      content: "Leia as anotações da aula.",
    }),
    201,
  );
  const published = await json<Entry>(
    await request(`lessons/${lesson.id}`, "PUT", {
      revision: lesson.revision,
      published: true,
    }),
  );
  assert.ok(published.publishedAt);

  const essay = await json<Entry>(
    await request("essays", "POST", {
      slug: "redacao-editorial",
      title: "Redação editorial",
      year: 2026,
      theme: "Estudo e cidadania",
      context: "Leia os textos motivadores.",
    }),
    201,
  );
  const updated = await json<Entry>(
    await request(`essays/${essay.id}`, "PUT", {
      revision: essay.revision,
      title: "Redação atualizada",
    }),
  );
  assert.equal(updated.title, "Redação atualizada");

  await error(
    await request("exams", "POST", {
      institutionId: "missing-school",
      year: 2028,
      title: "Sem instituição",
    }),
    409,
  );
  await error(
    await request(`essays/${essay.id}`, "PUT", {
      revision: updated.revision,
      sourceKey: "restrito",
    }),
    400,
  );
  await error(
    await request(
      `essays/${essay.id}`,
      "PUT",
      {
        revision: updated.revision,
        title: "Sem CSRF",
      },
      { ...headers, "x-csrf-token": "" },
    ),
    403,
  );
}
