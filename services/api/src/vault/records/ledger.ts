import type { EncryptedRecord } from "@atlas/core";
import { deny, type Row } from "../../runtime";
import { classify } from "./changes";

export const fields = `
  collection,record_id AS recordId,ciphertext,iv,version,updated_at AS updatedAt,
  deleted_at AS deletedAt,device_id AS deviceId,server_updated_at AS serverUpdatedAt
`;

const authorizedDevice = `EXISTS(SELECT 1 FROM vault_devices d JOIN vaults v
  ON v.id=d.vault_id WHERE d.vault_id=? AND d.device_id=? AND v.deleted_at IS NULL)`;

const mutation = `
  INSERT INTO vault_records(
    vault_id, collection, record_id, ciphertext, iv, version,
    updated_at, deleted_at, device_id, server_updated_at
  )
  SELECT ?, value->>'collection', value->>'recordId', value->>'ciphertext',
    value->>'iv', value->>'version', value->>'updatedAt', value->>'deletedAt',
    value->>'deviceId', max(strftime('%Y-%m-%dT%H:%M:%fZ','now'), coalesce((
      SELECT strftime('%Y-%m-%dT%H:%M:%fZ',max(server_updated_at),'+0.001 seconds')
      FROM vault_records WHERE vault_id=?
    ), ''))
  FROM json_each(?) WHERE ${authorizedDevice}
  ON CONFLICT(vault_id,collection,record_id) DO UPDATE SET
    ciphertext=excluded.ciphertext, iv=excluded.iv, version=excluded.version,
    updated_at=excluded.updated_at, deleted_at=excluded.deleted_at,
    device_id=excluded.device_id, server_updated_at=excluded.server_updated_at
  WHERE (excluded.version,excluded.updated_at,excluded.device_id)
      > (vault_records.version,vault_records.updated_at,vault_records.device_id)
  RETURNING collection, record_id AS recordId, version,
    server_updated_at AS serverUpdatedAt
`;

export async function store(
  db: D1Database,
  id: string,
  device: string,
  records: EncryptedRecord[],
) {
  const input = JSON.stringify(records);
  const ids = records.map((record) => [record.collection, record.recordId]);

  const [active, changes, final] = await db.batch<Row>([
    db.prepare(`SELECT 1 WHERE ${authorizedDevice}`).bind(id, device),
    db.prepare(mutation).bind(id, id, input, id, device),
    db
      .prepare(`SELECT ${fields} FROM vault_records WHERE vault_id=?
      AND (collection,record_id) IN (
        SELECT value->>0,value->>1 FROM json_each(?)
      )`)
      .bind(id, JSON.stringify(ids)),
    db
      .prepare(`
        UPDATE vault_devices SET last_seen_at=strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
        WHERE vault_id=? AND device_id=?
      `)
      .bind(id, device),
  ]);

  if (!active?.results.length) {
    deny();
  }

  return classify(records, changes?.results ?? [], final?.results ?? []);
}
