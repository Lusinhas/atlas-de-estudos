import { conflicts, type Row, type Table } from "../../content/schema";
import { Insert } from "../../database/sql/statement";
import { literal } from "../../database/sql/value";

export class DivisionSeed {
  private readonly rows = new Map<Row, Row | null>();
  private readonly positions = new Map<Row, unknown>();
  private readonly children = new Set<string>();
  private readonly parents = new Set<string>();

  protected protect(row: Row) {
    const position = this.positions.get(row) ?? row.position;
    this.rows.set(row, { ...row, position });
  }

  protected derive(row: Row) {
    this.rows.set(row, null);
  }

  protected keep(parent: string, child: string) {
    this.parents.add(parent);
    this.children.add(child);
  }

  protected rememberOrder(rows: Row[], group: string, scope: unknown) {
    for (const row of rows) {
      if (row[group] === scope && !this.positions.has(row)) {
        this.positions.set(row, row.position);
      }
    }
  }

  owns(row: Row) {
    return this.rows.has(row) || this.positions.has(row);
  }

  insert(table: Table, row: Row) {
    if (!this.rows.has(row)) {
      if (!this.positions.has(row)) {
        return [];
      }

      const initial = { ...row, position: this.positions.get(row) };

      return [new Insert(table, initial, ["position"]).row(initial)];
    }

    const seed = this.rows.get(row);

    if (!seed) {
      return [];
    }

    const columns = Object.keys(seed);
    const values = columns.map((k) => literal(seed[k]));
    const keys = conflicts[table.name].join(",");

    return [
      `INSERT INTO "${table.name}" (${columns}) VALUES (${values})
        ON CONFLICT (${keys}) DO NOTHING;`,
    ];
  }

  preserved(table: Table) {
    if (table.name === "assets" && this.children.size) {
      const ids = [...this.children, ...this.parents].map(literal).join(",");

      const body = "CASE WHEN json_valid(l.content) THEN l.content ELSE '[]' END";

      return `id NOT IN (SELECT cover_asset_id FROM lessons
          WHERE id IN (${ids}) AND cover_asset_id IS NOT NULL)
        AND id NOT IN (SELECT j.atom FROM lessons l,json_tree(${body}) j
          WHERE l.id IN (${ids}) AND j.key='assetId' AND j.type='text')
        AND "key" NOT IN (SELECT j.atom FROM lessons l,json_tree(${body}) j
          WHERE l.id IN (${ids}) AND j.key='key' AND j.type='text')`;
    }

    if (!this.children.size || !["lessons", "course_lessons"].includes(table.name)) {
      return "";
    }

    const key = table.name === "lessons" ? "id" : "lesson_id";

    return `${key} NOT IN (${[...this.children].map(literal).join(",")})`;
  }
}
