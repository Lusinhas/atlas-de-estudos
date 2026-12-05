import { areaSchema, institutionSlugSchema } from "@atlas/core";
import { first, invalid, now, type Row } from "../../../../runtime";
import { insert } from "../../../editor/persistence";
import { type Package, parentFirst } from "../format";

export class Registry {
  readonly writes: D1PreparedStatement[] = [];

  private readonly identities = new Map<string, string>();

  constructor(readonly db: D1Database) {}

  async find(table: string, column: string, value: unknown, course?: string) {
    if (typeof value !== "string" || !value) {
      return null;
    }

    const key = JSON.stringify([table, column, value, course]);
    const known = this.identities.get(key);

    if (known) {
      return known;
    }

    const filter = course ? " AND course_id=?" : "";
    const row = await first<{ id: string }>(
      this.db,
      `SELECT id FROM ${table} WHERE ${column}=?${filter}`,
      value,
      ...(course ? [course] : []),
    );

    return row?.id ?? null;
  }

  async id(table: string, column: string, value: string, course?: string) {
    const current = await this.find(table, column, value, course);
    const id = current ?? crypto.randomUUID();
    this.identities.set(JSON.stringify([table, column, value, course]), id);

    return { id, exists: !!current };
  }

  async named(table: string, data: Row, course?: string) {
    if (
      typeof data.slug !== "string" ||
      !/^[a-z0-9]+(?:-+[a-z0-9]+)*$/.test(data.slug)
    ) {
      invalid("Identificador de catálogo inválido.");
    }

    const { id, exists } = await this.id(table, "slug", data.slug, course);

    if (!exists) {
      this.writes.push(insert(this.db, table, { ...data, id, createdAt: now() }));
    }

    return id;
  }
}

export async function taxonomy(registry: Registry, content: Package) {
  for (const row of content.institutions) {
    if (
      !institutionSlugSchema.safeParse(row.slug).success ||
      typeof row.name !== "string"
    ) {
      invalid();
    }

    await registry.named("institutions", {
      slug: row.slug,
      name: row.name,
      shortName: row.shortName ?? row.name,
    });
  }

  for (const { row, parent } of parentFirst(content.subjects)) {
    if (!areaSchema.safeParse(row.area).success || typeof row.name !== "string") {
      invalid();
    }

    const parentId = await registry.find("subjects", "slug", parent);

    if (parent && !parentId) {
      if (await registry.find("subjects", "slug", row.slug)) {
        continue;
      }

      invalid("Assunto principal ausente no pacote e no acervo.");
    }

    await registry.named("subjects", {
      slug: row.slug,
      name: row.name,
      area: row.area,
      parentId,
      position: row.position ?? 0,
    });
  }
}
