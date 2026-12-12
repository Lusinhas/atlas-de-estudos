import { afterAll, beforeAll, expect, spyOn, test } from "bun:test";
import { eraseNotebook } from "~/features/sync/control";
import { read, transaction } from "~/features/sync/database";
import { Exchange } from "~/features/sync/exchange";
import { entries, listRecords, saveNote } from "~/features/sync/local";
import { database } from "~/features/sync/profile";
import { Browser } from "../../support/browser";
import { notes } from "../../support/pages";
import { NotebookServer } from "../../support/server";

const browser = new Browser("ana");

beforeAll(() => browser.install());
afterAll(() => browser.restore());

test("apagar o caderno limpa a cópia do aparelho e pede a exclusão da conta", async () => {
  await saveNote("question", "77", "Anotação para apagar");
  const db = await database();
  await transaction(db, ["meta"], true, async (tx) => {
    await read(tx.objectStore("meta").put({ key: "sync", value: { cursor: "9" } }));
  });
  const remote = spyOn(globalThis, "fetch").mockResolvedValue(
    Response.json({ ok: true }),
  );

  try {
    await eraseNotebook();

    const [url, options] = remote.mock.calls[0];
    expect(String(url)).toStartWith("/api/notebook?client=");
    expect(options).toMatchObject({ method: "DELETE" });
    expect(await entries()).toEqual([]);
    expect(
      await transaction(await database(), ["meta"], false, (tx) =>
        read(tx.objectStore("meta").get("sync")),
      ),
    ).toMatchObject({ value: { cursor: null, account: true } });
  } finally {
    remote.mockRestore();
  }
});

test("se o servidor recusa, o caderno do aparelho continua inteiro", async () => {
  await saveNote("question", "78", "Anotação que fica");
  const remote = spyOn(globalThis, "fetch").mockResolvedValue(
    Response.json({ error: { message: "Indisponível" } }, { status: 503 }),
  );

  try {
    await expect(eraseNotebook()).rejects.toThrow("Indisponível");
    expect(await listRecords("note")).toHaveLength(1);
  } finally {
    remote.mockRestore();
  }
});

test("apagar durante uma troca não traz os registros de volta", async () => {
  const server = new NotebookServer();
  const remote = server.listen();

  try {
    const first = new Exchange(await database(), "ana").run().catch(() => false);

    await server.pulling;
    await eraseNotebook();
    server.release(notes(1, false));
    await first;
    server.reply(notes(2, true));
    await new Exchange(await database(), "ana").run();

    expect(server.pushed).toEqual([]);
    expect(await listRecords("note")).toEqual([]);
  } finally {
    remote.mockRestore();
  }
});
