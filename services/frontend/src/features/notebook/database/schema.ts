import { scoped } from "~/features/identity/session/scope";
import { openStore } from "./io";

function schema(db: IDBDatabase) {
  if (!db.objectStoreNames.contains("records")) {
    const entries = db.createObjectStore("records", {
      keyPath: ["collection", "recordId"],
    });
    entries.createIndex("by-collection", "collection");
  }

  if (!db.objectStoreNames.contains("archives")) {
    const entries = db.createObjectStore("archives", {
      keyPath: ["owner", "collection", "recordId"],
    });
    entries.createIndex("owner", "owner");
  }

  if (!db.objectStoreNames.contains("meta")) {
    db.createObjectStore("meta", { keyPath: "key" });
  }
}

export function notebook() {
  return openStore(scoped("atlas-vivo"), 2, schema);
}
