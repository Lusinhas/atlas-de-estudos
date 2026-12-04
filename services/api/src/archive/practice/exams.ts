import { first, institution, isRow, missing, page, unpack } from "../../runtime";
import { booklets, examSelection, type Joined, verifiedSource } from "../booklets";
import { bookletCount } from "../languages";
import { phaseLabel } from "../phases";
import { questionRows } from "./questions";

const fields = `
  e.id, e.year, coalesce(${phaseLabel},'') AS phase, e.booklet, e.kind, e.title,
  e.source_url AS sourceUrl,
  e.answer_url AS answerUrl,
  ${bookletCount} AS questionCount,
  ${institution} AS
  institution
`;

const tables = "exams e JOIN institutions i ON i.id=e.institution_id";

export async function examList(db: D1Database, q: URLSearchParams, joined?: Joined[]) {
  const pairs = joined ?? (await booklets(db));

  const filter = await examSelection(db, q, pairs);

  const result = await page(db, q, {
    fields,
    from: tables,
    filter,
    order: "e.year DESC,i.slug,e.phase,e.booklet,e.id",
  });

  const counts = new Map(pairs.map((pair) => [pair.archive, pair.count]));
  const items = result.items.map((row) =>
    unpack(
      {
        ...row,
        questionCount:
          typeof row.id === "string"
            ? (counts.get(row.id) ?? row.questionCount)
            : row.questionCount,
      },
      ["institution"],
    ),
  );

  return { ...result, items };
}

export async function examDetail(db: D1Database, q: URLSearchParams, id: string) {
  const row = await first(
    db,
    `SELECT ${fields},e.metadata,e.source_key AS archiveKey,
      e.metadata->>'$.relatedExamSourceKey' AS parentKey FROM ${tables} WHERE e.id=?`,
    id,
  );

  if (!row) {
    missing();
  }

  const { archiveKey, parentKey, ...exam } = row;
  const [pair] =
    typeof archiveKey === "string" && verifiedSource(archiveKey)
      ? await booklets(db, archiveKey)
      : [];
  const scope = pair ? [pair.archive, pair.supplement] : [id];
  const identifiers = typeof parentKey === "string" ? { variant: id } : scope;
  const detail = unpack(exam, ["institution", "metadata"]);

  if (pair && isRow(detail.metadata)) {
    detail.questionCount = pair.count;
    detail.metadata = { totalOriginal: pair.totalOriginal, ...detail.metadata };
  }

  return {
    exam: detail,
    questions: await questionRows(db, q, identifiers),
  };
}
