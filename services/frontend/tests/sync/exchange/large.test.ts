import { afterAll, beforeAll, expect, test } from "bun:test";
import { RecordTooLarge } from "~/features/sync/client";
import { type Entry, read, transaction } from "~/features/sync/database";
import { Exchange } from "~/features/sync/exchange";
import { saveDraft } from "~/features/sync/local";
import { database } from "~/features/sync/profile";
import { Browser } from "../../support/browser";
import { notes } from "../../support/pages";
import { NotebookServer } from "../../support/server";

const browser = new Browser("flora");
const huge = "ação ".repeat(14_000);

const essay: Entry = {
  collection: "essay",
  recordId: "grande",
  value: { text: huge },
  deviceId: "este",
  updatedAt: "2026-12-08T10:00:00.000Z",
  deletedAt: null,
  version: 1,
  baseVersion: 0,
  dirty: true,
};

const note: Entry = { ...essay, collection: "note", recordId: "pequena", value: {} };

beforeAll(() => browser.install());

afterAll(() => browser.restore());

test("um registro grande demais fica de fora e o resto da fila sincroniza", async () => {
  await transaction(await database(), ["records"], true, async (tx) => {
    await read(tx.objectStore("records").put(essay));
    await read(tx.objectStore("records").put(note));
  });
  const server = new NotebookServer();
  const remote = server.listen();
  server.reply({ ...notes(1, false), records: [] });

  try {
    const exchange = new Exchange(await database(), "flora");

    await exchange.run();
    expect(server.pushed.map((row) => row.id)).toEqual(["note:pequena"]);
    expect([...exchange.blocked]).toEqual(["essay:grande"]);
    expect(await stored("essay", "grande")).toMatchObject({ dirty: true });
  } finally {
    remote.mockRestore();
  }
});

test("o aparelho recusa gravar um registro acima do limite da conta", async () => {
  await expect(saveDraft("enorme", huge)).rejects.toBeInstanceOf(RecordTooLarge);
  expect(await stored("essay", "enorme")).toBeUndefined();
});

async function stored(collection: string, id: string) {
  return transaction(await database(), ["records"], false, (tx) =>
    read<Entry | undefined>(tx.objectStore("records").get([collection, id])),
  );
}
