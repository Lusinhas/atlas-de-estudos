import type { Checkpoint, Database, Vault } from "./schema";

export async function storedVault(db: Database): Promise<Vault | null> {
  return parseVault(await db.get("meta", "vault"));
}

export function parseVault(row?: { value: unknown }): Vault | null {
  if (!row) {
    return null;
  }

  const { vaultId, phrase, createdAt } = fields(row.value);

  if (
    typeof vaultId !== "string" ||
    typeof phrase !== "string" ||
    typeof createdAt !== "string"
  ) {
    throw new Error("Não foi possível ler o cofre neste aparelho.");
  }

  return { vaultId, phrase, createdAt };
}

export async function checkpoint(db: Database, id?: string): Promise<Checkpoint> {
  const tx = db.transaction("meta");
  const row = await tx.store.get("sync");

  if (id !== undefined) {
    requireVault(id, await tx.store.get("vault"));
  }

  return parseCheckpoint(row);
}

export function parseCheckpoint(row?: { value: unknown }): Checkpoint {
  const { cursor, lastSyncAt } = fields(row?.value);

  return {
    cursor: typeof cursor === "string" ? cursor : null,
    lastSyncAt: typeof lastSyncAt === "string" ? lastSyncAt : null,
  };
}

export async function saveCheckpoint(db: Database, id: string, value: Checkpoint) {
  const tx = db.transaction("meta", "readwrite");
  requireVault(id, await tx.store.get("vault"));
  await tx.store.put({ key: "sync", value });
  await tx.done;
}

export function requireVault(id: string, member?: { value: unknown }) {
  if (fields(member?.value).vaultId !== id) {
    throw new Error("O vínculo com o cofre mudou durante a sincronização.");
  }
}

export function fields(value: unknown): Record<string, unknown> {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }

  return {};
}
