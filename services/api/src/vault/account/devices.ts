import { type Context, first, now, rows } from "../../runtime";
import {
  authorize,
  type Device,
  registration,
  type VaultRecord,
  verified,
} from "./access";

const columns = `
  device_id AS id, name, platform, created_at AS createdAt, last_seen_at AS lastSeenAt
`;

export class AuthorizedVault {
  private constructor(
    private db: D1Database,
    private record: VaultRecord,
  ) {}

  static async open(ctx: Context, id: string, payload?: Record<string, unknown>) {
    const record =
      ctx.path[1] === "autenticar"
        ? await verified(ctx, id, payload?.chaveDeAcesso)
        : await authorize(ctx, id);

    return new AuthorizedVault(ctx.env.DB, record);
  }

  async register(entry: Device) {
    const id = this.record.id;
    await registration(this.db, id, entry, now()).run();

    const query = `
      SELECT ${columns} FROM vault_devices WHERE vault_id=? AND device_id=?
    `;
    const registered = await first(this.db, query, id, entry.id);

    return { device: registered };
  }

  async removeDevice(deviceId: string) {
    const id = this.record.id;
    const result = await this.db
      .prepare(`
      DELETE FROM vault_devices WHERE vault_id=? AND device_id=?
    `)
      .bind(id, deviceId)
      .run();

    return { vaultId: id, deviceId, removed: !!result.meta.changes };
  }

  async remove() {
    const id = this.record.id;

    await this.db.batch([
      this.db.prepare("UPDATE vaults SET deleted_at=? WHERE id=?").bind(now(), id),
      this.db.prepare("DELETE FROM vault_devices WHERE vault_id=?").bind(id),
      this.db.prepare("DELETE FROM vault_records WHERE vault_id=?").bind(id),
    ]);

    return { vaultId: id, deleted: true };
  }

  async status() {
    const { id, createdAt, lastSeenAt } = this.record;
    const devicesQuery = `
      SELECT ${columns} FROM vault_devices WHERE vault_id=?
      ORDER BY last_seen_at DESC,device_id
    `;
    const syncQuery = `
      SELECT max(server_updated_at) AS time FROM vault_records WHERE vault_id=?
    `;

    const [devices, sync] = await Promise.all([
      rows(this.db, devicesQuery, id),
      first(this.db, syncQuery, id),
    ]);

    return {
      vaultId: id,
      createdAt,
      lastSeenAt,
      deletedAt: null,
      lastSyncAt: sync?.time ?? null,
      devices,
    };
  }
}
