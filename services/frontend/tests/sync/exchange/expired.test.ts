import { afterAll, beforeAll, expect, test } from "bun:test";
import { type Entry, read, transaction } from "~/features/sync/database";
import { Exchange } from "~/features/sync/exchange";
import { listRecords } from "~/features/sync/local";
import { database } from "~/features/sync/profile";
import { Browser } from "../../support/browser";
import { notes } from "../../support/pages";
import { NotebookServer } from "../../support/server";

const browser = new Browser("dora");

const clean: Entry = {
  collection: "note",
  recordId: "antiga",
  value: { body: "Apagada em outro aparelho há meses" },
  deviceId: "outro",
  updatedAt: "2026-01-01T10:00:00.000Z",
  deletedAt: null,
  version: 3,
  dirty: false,
};

const dirty: Entry = {
  ...clean,
  recordId: "pendente",
  value: { body: "Escrita sem rede" },
  version: 1,
  baseVersion: 0,
  dirty: true,
};

beforeAll(() => browser.install());

afterAll(() => browser.restore());

test("um cursor vencido recarrega a conta e envia só o que estava pendente", async () => {
  await seed({ cursor: "7", account: true });
  const server = new NotebookServer();
  const remote = server.listen();
  server.expired = "7";
  server.reply(notes(1, false));

  try {
    const exchange = new Exchange(await database(), "dora");

    expect(await exchange.run()).toBe(true);
    expect(exchange.notice).toBe("Este aparelho ficou muito tempo sem sincronizar.");
    expect(server.pulls).toEqual(["7", "", "5"]);
    expect(server.pushed.map((row) => row.id)).toEqual(["note:pendente"]);
    expect((await listRecords("note")).map((row) => row.id).sort()).toEqual([
      "n0",
      "n1",
      "n2",
      "n3",
      "n4",
      "pendente",
    ]);
  } finally {
    remote.mockRestore();
  }
});

async function seed(sync: unknown) {
  await transaction(await database(), ["meta", "records"], true, async (tx) => {
    await read(tx.objectStore("records").put(clean));
    await read(tx.objectStore("records").put(dirty));
    await read(tx.objectStore("meta").put({ key: "sync", value: sync }));
  });
}
