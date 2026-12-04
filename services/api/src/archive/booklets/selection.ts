import { Filter, term, values } from "../../runtime";
import { filterBoards, filterEditions } from "../affiliations";
import { filterPhases } from "../phases";
import { questionReference } from "../search";
import type { Joined } from "./registry";

export async function examSelection(
  db: D1Database,
  q: URLSearchParams,
  pairs: Joined[],
) {
  const filter = new Filter();

  if (pairs.length) {
    filter.add(
      "e.id NOT IN (SELECT value FROM json_each(?))",
      JSON.stringify(pairs.map((pair) => pair.supplement)),
    );
  }

  filterEditions(filter, q);
  filter.list(
    "e.kind",
    values(q, "tipos", ["vestibular", "enem", "simulado", "diagnostico", "outro"]),
  );
  filterPhases(filter, q);
  const text = term(q, "busca");

  if (text) {
    const reference = await questionReference(db, text);
    filterBoards(filter, reference.institutions, "id");

    if (reference.year !== undefined) {
      filter.add("e.year=?", reference.year);
    }

    if (reference.text) {
      filter.add(
        "instr(lower(e.title || ' ' || e.booklet),lower(?))>0",
        reference.text,
      );
    }
  }

  return filter;
}
