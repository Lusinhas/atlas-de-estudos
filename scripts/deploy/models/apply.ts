import { isDeepStrictEqual } from "node:util";
import type { Table } from "../content/schema";
import { literal } from "../database/sql/value";
import { matches } from "../transcripts/sql/compare";
import { type ModelRevision, modelRevisions } from "./catalog";

export function applyModels(tables: Table[]) {
  const included = new Map<string, ModelRevision>();
  const records = tables.find((table) => table.name === "essay_models");

  if (!records?.rows.length) {
    return included;
  }

  const catalog = modelRevisions();
  const prompts = tables.find((table) => table.name === "essay_prompts");
  const promptIds = new Map(prompts?.rows.map((r) => [r.source_key, r.id]));

  for (const model of records.rows) {
    const revision = catalog.get(String(model.source_key));

    if (!revision || model.author !== "Atlas") {
      continue;
    }

    const known = { content: model.content, comments: model.comments };

    if (![revision.before, revision.after].some((s) => isDeepStrictEqual(s, known))) {
      continue;
    }

    included.set(revision.sourceKey, revision);
    Object.assign(model, revision.after);

    if (revision.promptKey && !model.prompt_id && promptIds.has(revision.promptKey)) {
      model.prompt_id = promptIds.get(revision.promptKey);
    }
  }

  return included;
}

export function modelStatements(catalog: Map<string, ModelRevision>) {
  const current = "json_object('content',json(m.content),'comments',json(m.comments))";
  const author = "m.author='Atlas' AND m.source_key=r.doc->>'$.sourceKey'";

  return [...catalog.values()].flatMap((revision) => {
    const start = `WITH r(doc) AS (VALUES (${literal(revision)}))
      UPDATE essay_models AS m SET`;
    const content = `${start} content=r.doc->'$.after.content',
      comments=r.doc->'$.after.comments' FROM r
      WHERE ${author} AND ${matches(current, "r.doc->'$.before'")};`;

    if (!revision.promptKey) {
      return [content];
    }

    const link = `${start} prompt_id=p.id FROM r JOIN essay_prompts p
      ON p.source_key=r.doc->>'$.promptKey' WHERE ${author}
      AND m.prompt_id IS NULL AND ${matches(current, "r.doc->'$.after'")};`;

    return [content, link];
  });
}
