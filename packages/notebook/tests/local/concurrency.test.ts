import { expect, test } from "bun:test";
import { first, fixture } from "../support";

test("edições simultâneas preservam a sequência e uma confirmação antiga", async () => {
  const { db, records, device } = await fixture();
  const note = { collection: "note", recordId: "aula", value: "um" } as const;
  await records.edit(note, device.id, false);
  const sent = await records.pending();

  await Promise.all([
    records.edit({ ...note, value: "dois" }, device.id, false),
    records.edit({ ...note, value: "três" }, device.id, false),
  ]);
  await records.acknowledge(sent);
  const latest = first(await records.pending());

  expect(latest.version).toBe(3);
  expect(latest.updatedAt > first(sent).updatedAt).toBe(true);
  expect(latest.value).toBe("três");
  db.close();
});

test("conflitos preservam a edição recente e elevam sua versão", async () => {
  const { db, device, records } = await fixture();
  const entry = {
    collection: "essay",
    recordId: "energia",
    value: "hoje",
  } as const;
  await records.edit(entry, device.id, false);
  const local = first(await records.pending());

  const remote = {
    ...local,
    version: 32,
    value: "ontem",
    dirty: false,
    deviceId: "outro-aparelho",
    updatedAt: "2020-01-01T00:00:00.000Z",
  };
  await records.merge([remote]);
  const kept = first(await records.pending());

  expect(kept).toMatchObject({ version: 33, value: "hoje" });
  const deletion = new Date(Date.parse(kept.updatedAt) + 1).toISOString();
  await records.merge([
    { ...remote, deletedAt: deletion, updatedAt: deletion, value: null },
  ]);
  expect(await records.pending()).toHaveLength(0);
  expect((await records.list())[0]?.deletedAt).toBe(deletion);
  db.close();
});

test("uma versão superior prevalece com relógios diferentes", async () => {
  const { db, device, records } = await fixture();
  const entry = {
    collection: "essay",
    recordId: "cidade",
    value: "original",
  } as const;
  await records.edit(entry, device.id, false);
  const firstEdit = first(await records.pending());
  await records.acknowledge([firstEdit]);

  const remote = {
    ...firstEdit,
    version: 2,
    value: "corrigido",
    updatedAt: "2020-06-01T00:00:00.000Z",
    dirty: false,
  };
  await records.merge([remote, { ...firstEdit, dirty: false }]);
  expect(first(await records.list()).value).toBe(remote.value);

  const shorter = {
    ...remote,
    updatedAt: "2020-06-01T00:00:00Z",
    value: "revisto",
  };
  await records.merge([shorter, remote]);
  expect(first(await records.list()).value).toBe(shorter.value);

  const deletedAt = "2020-05-01T00:00:00.000Z";
  await records.merge([
    { ...remote, version: 3, updatedAt: deletedAt, deletedAt, value: null },
    remote,
  ]);
  expect(first(await records.list())).toMatchObject({ version: 3, deletedAt });
  expect(await records.pending()).toBeEmpty();
  db.close();
});
