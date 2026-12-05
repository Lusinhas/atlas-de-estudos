import { Database } from "bun:sqlite";
import { expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";

test("a atualização preserva guardas e avança cada revisão de mídia uma vez", () => {
  const db = new Database(":memory:");
  const dir = new URL("../../migrations/", import.meta.url);
  const files = readdirSync(dir).sort();

  try {
    for (const file of files.filter((name) => name < "0107_")) {
      db.run(readFileSync(new URL(file, dir), "utf8"));
    }
    db.run(`
      INSERT INTO assets(id,key,bucket,mime,created_at)
          VALUES('clip','media/a','atlas','image/png','2026');
      CREATE TRIGGER revision_assets_update AFTER UPDATE ON assets BEGIN
          UPDATE export_revision SET version=version+1;
      END;
      CREATE TRIGGER asset_catalog_revision_update AFTER UPDATE ON assets BEGIN
          UPDATE asset_catalog_revision SET version=version+1;
      END;
      CREATE TRIGGER asset_removal_update BEFORE UPDATE OF key ON assets BEGIN
          SELECT raise(ABORT,'reserved media location');
      END;
    `);
    const revision = (table: string) =>
      Number(db.query(`SELECT version FROM ${table}`).values()[0]?.[0]);
    const initial = revision("export_revision");
    db.run("UPDATE assets SET alt='Arquivo' WHERE id='clip'");
    expect(revision("export_revision") - initial).toBe(2);

    db.run(readFileSync(new URL("0107_handoff.sql", dir), "utf8"));
    const archive = revision("export_revision");
    const catalog = revision("asset_catalog_revision");
    db.run("UPDATE assets SET alt='Mapa' WHERE id='clip'");
    expect(revision("export_revision") - archive).toBe(1);
    expect(revision("asset_catalog_revision") - catalog).toBe(1);
    expect(() => db.run("UPDATE assets SET key='media/b'")).toThrow(
      "reserved media location",
    );
  } finally {
    db.close();
  }
});
