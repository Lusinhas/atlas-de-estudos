import { assets, covers } from "../../media";
import {
  Filter,
  first,
  firstItems,
  institution,
  page,
  type Row,
  unpack,
} from "../../runtime";
import { filterEditions } from "../affiliations";

import { essayReading } from "../grouping";
import { ParagraphReading } from "../paragraphs";
import { missingTranscription } from "../publication";

const fields = `
  e.id, e.slug, e.year, e.title, e.theme, e.cover_asset_id AS coverAssetId,
  ${institution} AS institution
`;

const tables =
  "student_essay_prompts e LEFT JOIN institutions i ON e.institution_id=i.id";

export async function prompts(db: D1Database, q: URLSearchParams) {
  const data = await page(db, q, selection(q));

  return { ...data, items: await decorate(db, data.items) };
}

export async function promptHits(db: D1Database, q: URLSearchParams, limit: number) {
  const hits = await firstItems(db, selection(q), limit);

  return decorate(db, hits);
}

export async function prompt(db: D1Database, identifier: string) {
  const row = await first(
    db,
    `
      SELECT ${fields}, e.context, e.source_url AS sourceUrl, e.source_key AS printKey
      FROM ${tables}
      WHERE e.id=coalesce(
        (SELECT id FROM essay_prompts WHERE id=?1),
        (SELECT id FROM essay_prompts WHERE slug=?1))
    `,
    identifier,
  );

  if (!row) {
    return missingTranscription(db, "essay_prompts", identifier);
  }

  const { printKey, ...record } = row;
  const original = essayReading(unpack(record, ["institution", "context"]));
  const reading = ParagraphReading.forSource(printKey);
  const essay = reading ? await reading.document(original) : original;

  return { essay: (await covers(db, [essay]))[0], assets: await assets(db, essay) };
}

function selection(q: URLSearchParams) {
  const filter = new Filter();
  filterEditions(filter, q, "essay");
  filter.search(q, "essay_prompts", "e");

  return { fields, from: tables, filter, order: "e.year DESC,e.slug" };
}

function decorate(db: D1Database, items: Row[]) {
  return covers(
    db,
    items.map((row) => unpack(row, ["institution"])),
  );
}
