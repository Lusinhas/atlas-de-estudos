import { publicEntry, readNotebook, revisionToken } from "../../../local";
import { database } from "../local/storage";
import { publish, vault } from "./state";

let revision = 0;

export async function refresh() {
  const turn = ++revision;
  const db = await database();
  const { rows, owner, deviceId, vaultId, lastSyncAt } = await readNotebook(db);

  if (turn !== revision) {
    return;
  }

  const entries = rows
    .filter((row) => !row.deletedAt)
    .map((row) => ({
      ...publicEntry(row),
      revision: revisionToken(owner, [row.collection, row.recordId], row),
    }));
  entries.sort((left, right) => right.updatedAt.localeCompare(left.updatedAt));

  const switched = vaultId !== vault.read().vaultId;

  publish(entries, {
    vaultId,
    deviceId,
    lastSyncAt,
    ...(switched && { devices: [], status: "Aguardando sincronização" }),
    ...(!vaultId && { status: "Sincronização desativada" }),
  });
}
