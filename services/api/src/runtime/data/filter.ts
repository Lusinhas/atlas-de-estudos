import { term } from "../http/input/params";

export class Filter {
  clauses: string[] = [];
  args: unknown[] = [];

  add(clause: string, ...args: unknown[]) {
    this.clauses.push(clause);
    this.args.push(...args);
  }

  list(column: string, values: string[]) {
    if (values.length) {
      this.add(`${column} IN (SELECT value FROM json_each(?))`, JSON.stringify(values));
    }
  }

  search(input: URLSearchParams | string, table: string, alias: string) {
    const query = typeof input === "string" ? input : term(input, "busca");

    if (!query) {
      return;
    }

    const words = query.match(/[\p{L}\p{N}]+/gu);

    if (!words?.length) {
      this.add("0");
    } else {
      this.add(
        `${alias}.rowid IN (SELECT rowid FROM ${table}_fts WHERE ${table}_fts MATCH ?)`,
        words.map((word) => `"${word}"*`).join(" AND "),
      );
    }
  }

  get where() {
    return this.clauses.length ? ` WHERE ${this.clauses.join(" AND ")}` : "";
  }
}

export function marks(values: readonly unknown[]) {
  return Array.from(values, () => "?").join(",");
}
