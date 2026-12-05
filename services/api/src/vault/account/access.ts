import { vaultCreateSchema, vaultIdentifierSchema } from "@atlas/core";

import { type Context, deny, digest, Failure, first, invalid } from "../../runtime";

export const authorizedDevice = `EXISTS(SELECT 1 FROM vault_devices d JOIN vaults v
  ON v.id=d.vault_id WHERE d.vault_id=? AND d.device_id=? AND v.deleted_at IS NULL)`;

export interface VaultRecord {
  id: string;
  createdAt: string;
  lastSeenAt: string;
  deletedAt: string | null;
}

export type Device = ReturnType<typeof device>;

export function vaultId(value: unknown) {
  const result = vaultIdentifierSchema.safeParse(value);

  if (!result.success) {
    invalid("Código de cofre inválido.");
  }

  return result.data;
}

export async function authorize(ctx: Context, id: string) {
  const token = ctx.request.headers
    .get("authorization")
    ?.match(/^Bearer ([^\s]{1,256})$/i)?.[1];

  if (!token) {
    deny();
  }

  return verified(ctx, id, await digest(token));
}

export async function verified(ctx: Context, id: string, hash: unknown) {
  if (typeof hash !== "string" || !/^[0-9a-f]{64}$/.test(hash)) {
    deny();
  }

  const vault = await first<VaultRecord>(
    ctx.env.DB,
    `
    SELECT id,created_at AS createdAt,last_seen_at AS lastSeenAt,
      deleted_at AS deletedAt
    FROM vaults WHERE id=? AND auth_hash=?
  `,
    id,
    hash,
  );

  if (!vault) {
    deny();
  }

  if (vault.deletedAt) {
    throw new Failure(410, "VAULT_GONE", "Este cofre foi excluído.");
  }

  return vault;
}

export function device(input: unknown) {
  const data = input as Record<string, unknown> | null;
  const result = vaultCreateSchema.shape.device.safeParse({
    id: data?.id,
    name: data?.nome ?? data?.name,
    platform: data?.plataforma ?? data?.platform ?? undefined,
  });

  if (!result.success) {
    invalid("Aparelho inválido.");
  }

  return result.data;
}

export function registration(
  db: D1Database,
  id: string,
  entry: Device,
  time: string,
  newOnly = false,
) {
  const condition = newOnly ? " AND changes()=1" : "";

  return db
    .prepare(`
    INSERT INTO vault_devices(vault_id,device_id,name,platform,created_at,last_seen_at)
    SELECT id,?,?,?,?,? FROM vaults WHERE id=? AND deleted_at IS NULL ${condition}
    ON CONFLICT(vault_id,device_id) DO UPDATE SET
      name=excluded.name,platform=excluded.platform,last_seen_at=excluded.last_seen_at
  `)
    .bind(entry.id, entry.name, entry.platform ?? null, time, time, id);
}
