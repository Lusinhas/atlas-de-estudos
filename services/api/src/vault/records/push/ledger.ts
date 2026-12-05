import type { EncryptedRecord } from "@atlas/core";
import { deny } from "../../../runtime";
import { authorizedDevice } from "../../account/access";
import { classify, type Reference, type Written } from "./changes";
import { mutationInputs } from "./inputs";

const winner = `(excluded.version,excluded.updated_at,excluded.device_id)
  > (vault_records.version,vault_records.updated_at,vault_records.device_id)`;
const replay = `excluded.version=vault_records.version
  AND excluded.updated_at=vault_records.updated_at
  AND excluded.device_id=vault_records.device_id
  AND excluded.deleted_at IS vault_records.deleted_at
  AND excluded.iv=vault_records.iv AND excluded.ciphertext=vault_records.ciphertext`;

const mutation = (source: string) => `
  WITH stamp AS MATERIALIZED (
    SELECT max(strftime('%Y-%m-%dT%H:%M:%fZ','now'), coalesce((
      SELECT strftime('%Y-%m-%dT%H:%M:%fZ',max(server_updated_at),'+0.001 seconds')
      FROM vault_records WHERE vault_id=?
    ), '')) AS time
  )
  INSERT INTO vault_records(
    vault_id, collection, record_id, ciphertext, iv, version,
    updated_at, deleted_at, device_id, server_updated_at
  )
  SELECT ?, value->>'collection', value->>'recordId', value->>'ciphertext',
    value->>'iv', value->>'version', value->>'updatedAt', value->>'deletedAt',
    value->>'deviceId', stamp.time
  FROM (${source}) CROSS JOIN stamp WHERE ${authorizedDevice}
  ON CONFLICT(vault_id,collection,record_id) DO UPDATE SET
    ciphertext=excluded.ciphertext, iv=excluded.iv, version=excluded.version,
    updated_at=excluded.updated_at, deleted_at=excluded.deleted_at,
    device_id=excluded.device_id, server_updated_at=CASE WHEN ${winner}
      THEN excluded.server_updated_at ELSE vault_records.server_updated_at END
  WHERE (${winner}) OR (${replay})
  RETURNING collection, record_id AS recordId, version, server_updated_at AS serverUpdatedAt,
    server_updated_at=(SELECT time FROM stamp) AS applied
`;

export async function store(
  session: D1DatabaseSession,
  id: string,
  device: string,
  records: EncryptedRecord[],
) {
  const input = mutationInputs(records);
  const source = input.map(() => "SELECT value FROM json_each(?)").join(" UNION ALL ");
  const keys = records.map(({ collection, recordId }) => [collection, recordId]);

  const [active, written, final] = await session.batch<Written>([
    session.prepare(`SELECT 1 WHERE ${authorizedDevice}`).bind(id, device),
    session.prepare(mutation(source)).bind(id, id, ...input, id, device),
    lastVersions(session, id, keys),
    session
      .prepare(`UPDATE vault_devices SET last_seen_at=strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
        WHERE vault_id=? AND device_id=?`)
      .bind(id, device),
  ]);

  if (!active?.results.length) {
    deny();
  }

  const markers: Reference[] = final?.results ?? [];

  return classify(records, written?.results ?? [], markers);
}

function lastVersions(session: D1DatabaseSession, id: string, keys: string[][]) {
  return session
    .prepare(`SELECT collection,record_id AS recordId,server_updated_at AS serverUpdatedAt
      FROM vault_records WHERE vault_id=? AND (collection,record_id) IN (
        SELECT value->>0,value->>1 FROM json_each(?)
      )`)
    .bind(id, JSON.stringify(keys));
}
