import { sourceDocument } from "@atlas/core/citations";
import { rows } from "../../runtime";
import { phaseLabel } from "../phases";
import { statementPreview } from "../previews";

const publicOrigin = "visible.id IS NOT NULL AND (q.source_key=?2 OR q.id=?2)";

export interface QuestionSource {
  id: string;
  sourceKey: string | null;
  questionId: string | null;
  sourceUrl: string | null;
  kind: string;
  board: string;
  year: number;
  number: number;
  phase: string;
  title: string | null;
}

interface SourceRow extends Omit<QuestionSource, "sourceUrl"> {
  questionUrl: string | null;
  examUrl: string | null;
  page: number | null;
}

export async function sources(db: D1Database, keys: Set<string>, application?: string) {
  const catalog = new Map<string, QuestionSource>();

  if (!keys.size) {
    return catalog;
  }

  const found = await rows<SourceRow>(
    db,
    `WITH wanted AS (SELECT value FROM json_each(?1))
     SELECT q.id,q.source_key AS sourceKey,visible.id AS questionId,q.kind,
       i.short_name AS board,e.year,q.number,q.page,
       q.source_url AS questionUrl,e.source_url AS examUrl,
       CASE WHEN ${publicOrigin} THEN coalesce(${phaseLabel},'') ELSE '' END AS phase,
       CASE WHEN ${publicOrigin}
         THEN ${statementPreview("q", 180)} END AS title
     FROM questions q JOIN exams e ON e.id=q.exam_id
     JOIN institutions i ON i.id=e.institution_id
     LEFT JOIN student_questions visible ON visible.id=q.id
     WHERE q.source_key IN (SELECT value FROM wanted)
        OR q.id IN (SELECT value FROM wanted)`,
    JSON.stringify([...keys]),
    application ?? null,
  );

  for (const { questionUrl, examUrl, page, ...row } of found) {
    const item = { ...row, sourceUrl: sourceDocument(questionUrl, examUrl, page) };
    catalog.set(item.id, item);
  }

  for (const item of [...catalog.values()]) {
    if (item.sourceKey) {
      catalog.set(item.sourceKey, item);
    }
  }

  return catalog;
}
