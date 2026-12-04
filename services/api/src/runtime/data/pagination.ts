import { integer } from "../http/input/params";
import { connection, type Row } from "./database";
import type { Filter } from "./filter";

interface Selection {
  fields: string;
  from: string;
  bindings?: unknown[];
  filter: Filter;
  order: string;
  hydrate?: { alias: string; from: string };
}

export function firstItems<T = Row>(
  binding: D1Database,
  selection: Selection,
  limit: number,
) {
  const source = `FROM ${selection.from}${selection.filter.where}`;

  return connection(binding).all<T>(selectPage(selection, source), [
    ...(selection.bindings ?? []),
    ...selection.filter.args,
    limit,
    0,
  ]);
}

export async function page<T = Row>(
  binding: D1Database,
  params: URLSearchParams,
  selection: Selection,
) {
  const { filter, from } = selection;
  const { page, pageSize } = paging(params);
  const offset = (page - 1) * pageSize;
  const source = `FROM ${from}${filter.where}`;

  const values = [...(selection.bindings ?? []), ...filter.args];
  const result = await connection(binding).window<T>({
    items: {
      sql: selectPage(selection, source),
      values: [...values, pageSize, offset],
    },
    count: {
      sql: `SELECT COUNT(*) AS total ${source}`,
      values,
    },
  });

  return { ...result, page, pageSize };
}

function selectPage({ fields, order, hydrate }: Selection, source: string) {
  const range = `${source} ORDER BY ${order} LIMIT ? OFFSET ?`;

  if (!hydrate) {
    return `SELECT ${fields} ${range}`;
  }

  return `SELECT ${fields} FROM ${hydrate.from}
    WHERE ${hydrate.alias}.rowid IN (SELECT ${hydrate.alias}.rowid ${range})
    ORDER BY ${order}`;
}

export function paging(params: URLSearchParams) {
  const page = integer(params.get("pagina") ?? params.get("page"), 1, 10_000);
  const pageSize = integer(params.get("porPagina") ?? params.get("pageSize"), 24, 100);

  return { page, pageSize };
}
