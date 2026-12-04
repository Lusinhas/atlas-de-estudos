import { isRow, type Row } from "../../../../runtime";
import { details } from "../../../editor/read/results";
import type { Resource } from "../../../editor/write/schemas";

export async function contents(db: D1Database, kind: Resource, id: string) {
  const result = await details(db, kind, id);
  const row: Row = result.lesson ?? result.essay ?? result.exam ?? result.question;
  const sourceKey = row.sourceKey ?? row.id;

  return {
    ...row,
    coverKey: result.cover?.key,
    ...(result.question && {
      choices: result.question.choices.map((choice) => ({
        ...choice,
        assetKey: choice.asset?.key,
      })),
    }),
    sourceKey,
    institutionSlug: isRow(row.institution) ? row.institution.slug : undefined,
    examSourceKey:
      kind === "questions"
        ? await db
            .prepare("SELECT coalesce(source_key,id) FROM exams WHERE id=?")
            .bind(row.examId)
            .first<string>("coalesce(source_key,id)")
        : undefined,
    subjectSlug: isRow(row.subject) ? row.subject.slug : undefined,
    topicSlug: isRow(row.topic) ? row.topic.slug : undefined,
  };
}
