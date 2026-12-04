import { type Environment, type Row, rows } from "../../../../runtime";
import { type Resource, table } from "../../../editor/write/schemas";
import { type Entries, size, tar, utf8 } from "../../archive";
import type { Section } from "../format/manifest";
import { exportAssets } from "./assets";
import { contents } from "./content";

export class PackageWriter {
  private files: Entries = new Map();
  private paths: Record<string, string> = {};
  private total = 0;

  constructor(private env: Environment) {}

  async pack(sections: Section[]) {
    for (const kind of sections) {
      const records = await this.items(kind);
      const path = `content/${kind}.json`;

      this.paths[kind] = path;
      this.files.set(path, utf8.encode(JSON.stringify(records)));
    }

    const manifest = {
      format: "atlas-package",
      version: 1,
      source: "atlas",
      files: this.paths,
    };
    this.files.set("manifest.json", utf8.encode(JSON.stringify(manifest)));

    return tar(this.files);
  }

  private reserve(bytes: number) {
    this.total += bytes;
    size(this.total);
  }

  private async resources(kind: Resource) {
    const records = await rows<{ id: string }>(
      this.env.DB,
      `SELECT id FROM ${table(kind)} ORDER BY id`,
    );
    const entries: Row[] = [];

    for (const record of records) {
      const data = await contents(this.env.DB, kind, record.id);
      const bytes = utf8.encode(JSON.stringify(data)).length;

      this.reserve(bytes);
      entries.push(data);
    }

    return entries;
  }

  private async items(kind: Section) {
    if (kind === "assets") {
      const bytes = await this.env.DB.prepare(
        "SELECT coalesce(sum(bytes),0) AS total FROM assets",
      ).first<number>("total");
      size(this.total + (bytes ?? 0));

      return exportAssets(this.env, this.files, (bytes) => this.reserve(bytes));
    }

    if (kind === "institutions") {
      return rows(
        this.env.DB,
        "SELECT slug,name,short_name AS shortName FROM institutions",
      );
    }

    if (kind === "subjects") {
      return rows(
        this.env.DB,
        `
        SELECT s.slug,s.name,s.area,s.position,p.slug AS parentSlug
        FROM subjects s LEFT JOIN subjects p ON p.id=s.parent_id
        ORDER BY s.parent_id IS NOT NULL
      `,
      );
    }

    return this.resources(kind);
  }
}
