import { z } from "zod";
import { statementPreview } from "../../../archive/previews";
import { institution, invalid, page, term, unpack } from "../../../runtime";
import { searchFilter } from "../../lookup";
import { type Resource, table } from "../write/schemas";
import { joins } from "./results";

const select = {
  lessons: `x.slug,x.title,x.subtitle,x.module_id AS moduleId,m.title AS moduleTitle,
    c.slug AS courseSlug,c.title AS courseTitle,c.area,x.kind,
    x.reading_minutes AS readingMinutes,x.published_at AS publishedAt,x.position`,
  questions: `
    x.exam_id AS examId, x.number, x.code, x.kind, x.difficulty,
    ${statementPreview("x", 300)} AS statementPreview, x.has_solution AS hasSolution,
    s.slug AS subjectSlug, t.slug AS topicSlug, e.year AS examYear, i.slug AS
    institutionSlug
  `,
  exams: `
    x.institution_id AS institutionId, x.year, x.phase, x.booklet, x.kind, x.title,
    x.source_url AS sourceUrl, x.answer_url AS answerUrl, x.question_count AS
    questionCount, ${institution} AS institution
  `,
  essays: `
    x.slug, x.institution_id AS institutionId, x.year, x.title, x.theme,
    x.cover_asset_id AS coverAssetId, x.created_at AS createdAt, i.slug AS
    institutionSlug
  `,
};

export async function list(db: D1Database, kind: Resource, q: URLSearchParams) {
  const column = kind === "questions" ? "x.statement_text" : "x.title";
  const filter = searchFilter(q, ["x.id"], `coalesce(x.source_key,'')||' '||${column}`);

  if (kind === "questions") {
    filter.add(`likely(x.exam_id IN (SELECT e.id FROM exams e
      WHERE e.institution_id IN (SELECT id FROM institutions)))`);
  }

  if (kind === "exams" && q.has("instituicao")) {
    const id = z.uuid().safeParse(term(q, "instituicao"));

    if (!id.success) {
      invalid("Identificador de instituição inválido.");
    }

    filter.add("x.institution_id=?", id.data);
  }

  if (kind === "lessons" && q.has("lessonKind")) {
    filter.add("x.kind=?", term(q, "lessonKind"));
  }

  const fields = `x.id,x.source_key AS sourceKey,${select[kind]}`;
  const source = `${table(kind)} x ${joins[kind]}`;
  const result = await page(db, q, {
    fields,
    from: kind === "questions" ? "questions x" : source,
    hydrate: kind === "questions" ? { alias: "x", from: source } : undefined,
    filter,
    order: "x.created_at DESC,x.id",
  });
  const items = result.items.map((row) => {
    if (kind === "questions") {
      return { ...row, hasSolution: !!row.hasSolution };
    }

    return unpack(row, ["institution"]);
  });

  return { ...result, items };
}
