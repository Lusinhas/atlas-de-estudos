import { literal } from "../database/sql/value";
import { matches } from "../transcripts/sql/compare";
import type { ModelRevision } from "./catalog";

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
