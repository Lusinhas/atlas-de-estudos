import { openDB } from "idb";
import type { Database, NotebookSchema } from "./schema";

export async function openNotebook(name = "atlas-vivo"): Promise<Database> {
  const database = await openDB<NotebookSchema>(name, 2, {
    async upgrade(db, version, _next, tx) {
      const archives = db.createObjectStore("archives", {
        keyPath: ["owner", "collection", "recordId"],
      });
      archives.createIndex("owner", "owner");

      if (!version) {
        const records = db.createObjectStore("records", {
          keyPath: ["collection", "recordId"],
        });
        records.createIndex("by-collection", "collection");
        db.createObjectStore("meta", { keyPath: "key" });

        return;
      }

      const meta = tx.objectStore("meta");
      const vault = await meta.get("vault");

      if (!vault && (await tx.objectStore("records").count())) {
        await meta.put({ key: "owner", value: "offline" });
      }
    },
    blocking() {
      database.close();
    },
  });

  return database;
}
