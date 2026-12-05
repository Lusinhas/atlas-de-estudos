import assert from "node:assert/strict";

import { type Client, error, json } from "../protocol/index.ts";

export async function synchronization(
  api: Client,
  headers: Record<string, string>,
  vaultId: string,
  deviceId: string,
) {
  const record = {
    collection: "note",
    recordId: "test-note",
    deviceId,
    version: 1,
    updatedAt: "2026-12-04T12:00:00.000Z",
    deletedAt: null,
    iv: Buffer.alloc(12, 7).toString("base64url"),
    ciphertext: Buffer.alloc(22, 5).toString("base64url"),
  };
  const batch = { vaultId, deviceId, records: [{ ...record, baseVersion: 0 }] };
  const push = (body: typeof batch & { cofreId?: string }) =>
    api(`/api/sync/push?vaultId=${vaultId}`, {
      method: "POST",
      headers: { ...headers, "content-type": "application/json" },
      body: JSON.stringify(body),
    });

  const pull = () => api(`/api/sync/pull?vaultId=${vaultId}&limit=1`, { headers });

  await error(await push({ ...batch, cofreId: vaultId }), 400);
  assert.deepEqual((await json<{ records: unknown[] }>(await pull())).records, []);

  const applied = await json<{
    vaultId: string;
    applied: { serverUpdatedAt: string }[];
    unchanged: unknown[];
    conflicts: unknown[];
  }>(await push(batch));
  const serverUpdatedAt = applied.applied[0]?.serverUpdatedAt;
  assert.ok(serverUpdatedAt);
  assert.equal(applied.vaultId, vaultId);
  assert.deepEqual(applied.applied, [
    {
      collection: record.collection,
      recordId: record.recordId,
      version: 1,
      serverUpdatedAt,
    },
  ]);
  assert.deepEqual(applied.unchanged, []);
  assert.deepEqual(applied.conflicts, []);

  const page = await json<{ vaultId: string; hasMore: boolean; records: unknown[] }>(
    await pull(),
  );
  assert.equal(page.vaultId, vaultId);
  assert.equal(page.hasMore, false);
  assert.deepEqual(page.records, [{ ...record, serverUpdatedAt }]);
}
