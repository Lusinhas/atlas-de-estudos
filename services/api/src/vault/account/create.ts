import { body, type Context, Failure, first, invalid, json, now } from "../../runtime";
import { device, registration, vaultId } from "./access";

export async function create(ctx: Context) {
  const input = await body(ctx.request);
  const id = vaultId(input.cofreId ?? input.vaultId);
  const hash = input.chaveDeAcesso ?? input.authHash;
  const entry = device(input.aparelho ?? input.device);

  if (typeof hash !== "string" || !/^[0-9a-f]{64}$/.test(hash)) {
    invalid();
  }

  const time = now();
  const db = ctx.env.DB;
  const [result] = await db.batch([
    db
      .prepare(`INSERT OR IGNORE INTO vaults(id,auth_hash,created_at,last_seen_at)
      VALUES(?,?,?,?)`)
      .bind(id, hash, time, time),
    registration(db, id, entry, time, true),
  ]);

  if (!result?.meta.changes) {
    const same = await first(
      db,
      `SELECT id FROM vaults WHERE id=? AND auth_hash=?
      AND deleted_at IS NULL`,
      id,
      hash,
    );

    if (!same) {
      throw new Failure(409, "VAULT_CONFLICT", "Código de cofre indisponível.");
    }
  }

  return json(
    { vaultId: id, created: !!result?.meta.changes, deletedAt: null },
    result?.meta.changes ? 201 : 200,
  );
}
