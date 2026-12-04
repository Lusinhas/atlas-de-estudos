import assert from "node:assert/strict";

import {
  decryptSyncRecord,
  encryptSyncRecord,
  syncPullResponseDtoSchema,
  syncPushResponseDtoSchema,
} from "@atlas/core";
import type { Service } from "../checks";
import { Device } from "./client";

export async function transfer(site: Service) {
  const { client: sender, phrase } = await Device.create(site);
  const text = "Uma escala compara duas distâncias.";
  const record = await encryptSyncRecord({
    ...sender.access,
    collection: "note",
    recordId: "mapa",
    deviceId: sender.id,
    version: 1,
    updatedAt: new Date().toISOString(),
    deletedAt: null,
    value: { body: text },
  });
  const upload = await sender.request("sincronizacao/enviar", {
    vaultId: sender.access.vaultId,
    deviceId: sender.id,
    records: [record],
  });
  assert.equal(upload.status, 200);
  const receipt = syncPushResponseDtoSchema.parse(await upload.json());
  assert.equal(receipt.applied[0]?.recordId, "mapa");

  const receiver = await Device.join(site, phrase);
  const reply = await receiver.request("sincronizacao/receber");
  assert.equal(reply.status, 200);
  const wire = await reply.text();
  assert.ok(!wire.includes(text) && !wire.includes(phrase));
  const saved = syncPullResponseDtoSchema.parse(JSON.parse(wire)).records[0];
  assert.ok(saved);
  const restored = await decryptSyncRecord({ ...receiver.access, record: saved });
  assert.deepEqual(restored, { body: text });
}
