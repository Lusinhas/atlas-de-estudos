import { z } from "zod";
import { Filter, term } from "../../runtime";

const uuid = z.uuid();

export function searchFilter(
  query: URLSearchParams,
  identifiers: string[],
  searchable: string,
  aliases?: (text: string) => Filter,
) {
  const filter = new Filter();
  const text = term(query, "q") || term(query, "search") || term(query, "busca");

  if (!text) {
    return filter;
  }

  if (uuid.safeParse(text).success) {
    const clauses = identifiers.map((column) => `${column} IN (?,?)`);
    const args = identifiers.flatMap(() => [text, text.toLowerCase()]);

    filter.add(`(${clauses.join(" OR ")})`, ...args);
  } else {
    const options = aliases?.(text) ?? new Filter();
    options.add(`instr(lower(${searchable}),lower(?))>0`, text);
    filter.add(`(${options.clauses.join(" OR ")})`, ...options.args);
  }

  return filter;
}
