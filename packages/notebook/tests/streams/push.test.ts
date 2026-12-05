import { expect, test } from "bun:test";
import { send } from "../../src/sync";
import { encrypted, fixture, intercept, stamp } from "../support";

test("retém registros enquanto a confirmação cifrada do lote chega incompleta", async () => {
  const session = await fixture();
  const { db, records, device, credentials } = session;
  const payload = "x".repeat(149_970);
  let partial = true;

  try {
    const conflicts = await Promise.all(
      Array.from({ length: 16 }, async (_, index) => {
        const recordId = `grande-${index}`;
        await records.edit(
          { collection: "note", recordId, value: "local" },
          device.id,
          false,
        );
        const server = await encrypted(session, recordId, payload);

        return { collection: server.collection, recordId, server };
      }),
    );
    const body = new TextEncoder().encode(
      JSON.stringify({
        vaultId: credentials.vaultId,
        serverTime: stamp,
        applied: [],
        unchanged: [],
        conflicts,
      }),
    );
    expect(body.length).toBeGreaterThan(3_000_000);
    intercept(() => streamed(body, partial));

    await expect(send(session)).rejects.toThrow();
    const pending = await records.pending();
    expect(pending).toHaveLength(16);
    expect(pending.every((row) => row.version === 1 && row.value === "local")).toBe(
      true,
    );

    partial = false;
    await expect(send(session)).resolves.toBe(16);
    expect((await records.pending()).map((row) => row.version)).toEqual(
      Array.from({ length: 16 }, () => 9),
    );
  } finally {
    db.close();
  }
});

function streamed(bytes: Uint8Array, partial: boolean) {
  let offset = 0;
  const stream = new ReadableStream({
    pull(controller) {
      if (partial && offset > 0) {
        controller.error(new Error("Conexão interrompida."));
      } else if (offset < bytes.length) {
        controller.enqueue(bytes.subarray(offset, offset + 65_536));
        offset += 65_536;
      } else {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: { "Content-Type": "application/json" },
  });
}
