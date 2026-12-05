import { expect, test } from "bun:test";
import type { Entry } from "~/features/notebook/local/database";
import { batches } from "~/features/notebook/vault/exchange/outgoing";
import { createPhrase, derive } from "~/features/notebook/vault/identity";

test("limita cada lote pela quantidade e pelos bytes após cifrar", async () => {
  const identity = await derive(await createPhrase());
  const template: Entry = {
    collection: "note",
    recordId: "",
    value: { text: "a" },
    deviceId: "qa",
    version: 1,
    updatedAt: "2026-08-01T00:00:00.000Z",
    dirty: true,
    deletedAt: null,
  };
  const records = Array.from({ length: 501 }, (_, id) => ({
    ...template,
    recordId: String(id),
  }));
  const sizes = [];

  for await (const batch of batches(identity, records, "qa")) {
    sizes.push(batch.length);
  }

  expect(sizes).toEqual([500, 1]);
  const large = records
    .slice(0, 16)
    .map((r) => ({ ...r, value: { text: "á".repeat(50_000) } }));
  const lengths = [];

  for await (const batch of batches(identity, large, "qa")) {
    const bytes = new Blob([JSON.stringify(batch.map((r) => r.record))]).size;

    expect(bytes).toBeLessThan(1_500_000);
    lengths.push(batch.length);
  }

  expect(lengths).toEqual([11, 5]);
});
