import { checkpoint, saveCheckpoint } from "../../local";
import { decode, type Session, verifyVault } from "./context";

export async function receive({ db, credentials, remote, records }: Session) {
  const saved = await checkpoint(db, credentials.vaultId);
  const seen = new Set<string | null>();
  let cursor = saved.cursor;

  for (;;) {
    seen.add(cursor);

    const page = await remote.pull(cursor);

    verifyVault(credentials.vaultId, page.vaultId);

    if (page.hasMore && (!page.nextCursor || seen.has(page.nextCursor))) {
      throw new Error("A paginação do cofre não avançou.");
    }

    const decoded = await Promise.all(
      page.records.map((row) => decode(credentials, row)),
    );
    cursor = page.nextCursor ?? cursor;

    await records.merge(decoded);
    await saveCheckpoint(db, credentials.vaultId, { ...saved, cursor });

    if (!page.hasMore) {
      return cursor;
    }
  }
}
