import {
  Filter,
  first,
  missing,
  page,
  type Row,
  term,
  unpack,
  values,
} from "../../runtime";
import { filterEditions } from "../affiliations";

const modelFields = `
    e.id, e.slug, e.title, e.theme, e.board, e.year, e.author, e.genre, CAST(
    e.score AS REAL) AS score, CAST(e.max_score AS REAL) AS maxScore, e.source_url
    AS sourceUrl, e.criteria_url AS criteriaUrl
  `;

const repertoireFields = `
    e.id, e.slug, e.name, e.author, e.idea, e.uses, e.limit_note AS limits,
    e.source_url AS sourceUrl
  `;

const modelsTable = "essay_models e LEFT JOIN institutions i ON i.id=e.institution_id";

export async function libraryList(db: D1Database, q: URLSearchParams, model: boolean) {
  const filter = new Filter();

  if (model) {
    filterEditions(filter, q, "model");
    filter.list("e.board", values(q, "bancas"));
  }

  const text = term(q, "busca");

  if (text) {
    const columns = model ? "e.title || ' ' || e.theme" : "e.name || ' ' || e.idea";

    filter.add(
      `instr(lower(${columns} || ' ' || coalesce(e.author,'')),lower(?))>0`,
      text,
    );
  }

  const data = await page<Row & { slug: string }>(db, q, {
    fields: model ? modelFields : repertoireFields,
    from: model ? modelsTable : "essay_repertoires e",
    filter,
    order: model ? "e.year DESC,e.slug" : "e.name,e.slug",
  });

  return { ...data, items: data.items.map((row) => format(row, model)) };
}

export async function libraryDetail(db: D1Database, slug: string, model: boolean) {
  const sql = model
    ? `
      SELECT ${modelFields}, content, comments
      FROM ${modelsTable}
      WHERE e.slug=? OR replace(e.slug, '--', '-') =?
      ORDER BY e.slug=? DESC
      LIMIT 1
    `
    : `SELECT ${repertoireFields} FROM essay_repertoires e WHERE e.slug=?`;
  const row = await first<Row & { slug: string }>(
    db,
    sql,
    ...(model ? [slug, slug, slug] : [slug]),
  );

  return row ? format(row, model) : missing();
}

export async function library(db: D1Database) {
  const q = new URLSearchParams({ porPagina: "6" });
  const [models, repertoires, prompts] = await Promise.all([
    libraryList(db, q, true),
    libraryList(db, q, false),
    first(db, "SELECT count(*) AS n FROM student_essay_prompts"),
  ]);

  return {
    counts: {
      models: models.total,
      repertoires: repertoires.total,
      prompts: prompts?.n ?? 0,
    },
    recentModels: models.items,
    recentRepertoires: repertoires.items,
  };
}

function format(row: Row & { slug: string }, model: boolean) {
  return model
    ? { ...unpack(row, ["content", "comments"]), urlSlug: row.slug.replace(/-+/g, "-") }
    : unpack(row, ["uses"]);
}
