import { first, unpack } from "../../runtime";

interface Group {
  columns: string;
  query: string;
}

export class Facets {
  private readonly query: string;
  private readonly names: string[];

  constructor(source: string, groups: Record<string, Group>) {
    const fields = Object.entries(groups).map(([name, group]) => project(name, group));

    this.query = `WITH ${source} SELECT ${fields.join(",")}`;
    this.names = Object.keys(groups);
  }

  async read(db: D1Database) {
    const row = await first(db, this.query);

    if (!row) {
      throw new Error("O D1 retornou um agrupamento incompleto.");
    }

    return unpack(row, this.names);
  }
}

function project(name: string, group: Group) {
  const fields = group.columns.split(" ").map((key) => `'${key}',${key}`);

  return `(SELECT json_group_array(json_object(${fields.join(",")}))
    FROM (${group.query})) AS ${name}`;
}
