import { expect, test } from "bun:test";
import type { EncryptedRecord } from "@atlas/core";
import { send } from "../../src/sync";
import { fixture, intercept, stamp } from "../support";

test("divide respostas limitadas preservando a mesma cifra e o aparelho ativo", async () => {
  const session = await fixture();
  const { db, device, records, credentials } = session;
  const submissions: EncryptedRecord[][] = [];
  const first = {
    collection: "note",
    recordId: "A",
    value: "registro A",
  } as const;
  const second = {
    collection: "note",
    recordId: "B",
    value: "registro B",
  } as const;

  await records.edit(first, "device-previous", false);
  await records.edit(second, device.id, false);
  intercept(async (request) => {
    const body = (await request.json()) as { records: EncryptedRecord[] };
    submissions.push(body.records);
    expect(body.records.every(({ deviceId }) => deviceId === device.id)).toBe(true);

    if (body.records.length === 2) {
      return Response.json({}, { status: 413 });
    }

    return {
      vaultId: credentials.vaultId,
      serverTime: stamp,
      applied: body.records.map((row) => ({ ...row, serverUpdatedAt: stamp })),
      unchanged: [],
      conflicts: [],
    };
  });

  try {
    await expect(send(session)).resolves.toBe(2);
    expect(submissions.map((batch) => batch.length)).toEqual([2, 1, 1]);
    expect(submissions.slice(1).flat()).toEqual(submissions[0] ?? []);
    expect(await records.pending()).toHaveLength(0);
  } finally {
    db.close();
  }
});
