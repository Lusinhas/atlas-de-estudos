import type { IDBPTransaction } from "idb";
import { type Database, fields, type NotebookSchema } from "../database";
import { activeOwner } from "../revisions";
import { conflict } from "./conflict";
import { type RecoveryRow, rewriteRow } from "./row";
import { rewriteRows } from "./source";

export const rewriteCopiesKey = "rewrite:local-notebooks";
type Transaction = IDBPTransaction<
  NotebookSchema,
  ["meta", "records", "archives"],
  "readwrite"
>;

export async function recoverRewriteNotebook(db: Database, source?: string) {
  const prepared = await Promise.all((await rewriteRows(source)).map(rewriteRow));
  const incoming = prepared.filter((entry) => entry !== undefined);
  if (!incoming.length) {
    return;
  }

  const tx = db.transaction(["meta", "records", "archives"], "readwrite");
  const meta = tx.objectStore("meta");
  const active = await activeOwner(meta);
  const owner = active ?? "offline";
  if (!active) {
    await meta.put({ key: "owner", value: owner });
  }

  const known = fields((await meta.get(rewriteCopiesKey))?.value);
  for (const item of incoming) {
    if (!(await meta.getKey(item.marker))) {
      await recover(tx, owner, item);
      if (item.owner !== "offline") {
        known[item.owner] = true;
      }
      await meta.put({ key: item.marker, value: true });
    }
  }

  await meta.put({ key: rewriteCopiesKey, value: known });
  await tx.done;
}

async function recover(tx: Transaction, owner: string, input: RecoveryRow) {
  const { record } = input;
  const records = tx.objectStore("records");
  const archives = tx.objectStore("archives");
  const active = input.owner === owner;
  const old = active
    ? await records.get([record.collection, record.recordId])
    : await archives.get([input.owner, record.collection, record.recordId]);

  const row = old ? conflict(old, input) : record;
  if (!row) {
    return;
  }

  if (active) {
    await records.add(row);
  } else {
    await archives.add({ ...row, owner: input.owner });
  }
}
