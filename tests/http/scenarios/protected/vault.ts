import assert from "node:assert/strict";
import { createHash } from "node:crypto";

import { type Client, error, json } from "../protocol/index.ts";

export async function vault(api: Client) {
  const vaultId = "0123456789ABCDEFGHJKMNPQRS";
  const token = "atlas-test-local-vault-token";
  const authHash = createHash("sha256").update(token).digest("hex");
  const path = `/api/cofres/meu?cofreId=${vaultId}`;
  const device = { id: "atlas-test-device", name: "Aparelho de teste" };
  const created = await api("/api/cofres", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ vaultId, authHash, device }),
  });
  const account = await json<{ vaultId: string; created: boolean }>(created, 201);
  assert.equal(account.vaultId, vaultId);
  assert.equal(account.created, true);
  await error(await api(path), 401);

  const allowed = await api(path, { headers: { authorization: `Bearer ${token}` } });
  const current = await json<{ vaultId: string; devices: (typeof device)[] }>(allowed);

  assert.equal(current.vaultId, vaultId);
  assert.deepEqual(
    current.devices.map(({ id, name }) => ({ id, name })),
    [device],
  );
}
