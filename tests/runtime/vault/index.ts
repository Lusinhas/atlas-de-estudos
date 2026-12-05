import assert from "node:assert/strict";

import {
  decryptSyncRecord,
  encryptSyncRecord,
  syncPullResponseDtoSchema,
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
    version: 2,
    updatedAt: new Date().toISOString(),
    deletedAt: null,
    value: { body: text },
  });
  const receipt = await sender.push([record]);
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

  const stale = await encryptSyncRecord({
    ...receiver.access,
    collection: "note",
    recordId: record.recordId,
    deviceId: receiver.id,
    version: 1,
    updatedAt: "2020-01-01T00:00:00.000Z",
    deletedAt: null,
    value: { body: "Primeiro rascunho." },
  });
  const { conflicts } = await receiver.push([stale]);
  assert.equal(conflicts.length, 1);
  assert.deepEqual(conflicts[0]?.server, saved);
}
