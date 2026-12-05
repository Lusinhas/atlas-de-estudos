import { expect, spyOn, test } from "bun:test";
import { attach, checkpoint, unlink } from "../../src/local";
import { prepare, receive } from "../../src/sync";
import { encrypted, fixture, intercept } from "../support";

test("retoma a leitura pela última página totalmente autenticada", async () => {
  const session = await fixture();
  const first = await encrypted(session, "fonte", { body: "resumo" });
  const second = await encrypted(session, "tarefa", null);
  let damaged = true;
  const cursors: Array<string | null> = [];

  intercept((request) => {
    const cursor = new URL(request.url).searchParams.get("cursor");
    cursors.push(cursor);

    expect(request.headers.get("Authorization")).toBe(
      `Bearer ${session.credentials.authToken}`,
    );
    const record = damaged ? { ...second, recordId: "modificada" } : second;

    return {
      vaultId: session.credentials.vaultId,
      records: cursor ? [record] : [first],
      hasMore: !cursor,
      nextCursor: cursor ? "fim" : "pagina-dois",
    };
  });

  await expect(receive(session)).rejects.toThrow();
  expect((await checkpoint(session.db)).cursor).toBe("pagina-dois");
  expect(await session.db.count("records")).toBe(1);
  damaged = false;
  await receive(session);

  expect(cursors).toEqual([null, "pagina-dois", "pagina-dois"]);
  expect((await checkpoint(session.db)).cursor).toBe("fim");
  expect(await session.db.get("records", ["note", "tarefa"])).toMatchObject({
    value: null,
    deletedAt: second.deletedAt,
    dirty: false,
  });
  session.db.close();
});

test("uma página cíclica não avança o cursor", async () => {
  const session = await fixture();
  intercept(() => ({
    vaultId: session.credentials.vaultId,
    records: [],
    hasMore: true,
    nextCursor: null,
  }));

  await expect(receive(session)).rejects.toThrow("paginação");
  expect((await checkpoint(session.db)).cursor).toBeNull();
  session.db.close();
});

test("uma resposta atrasada preserva os dados e o cursor do outro cofre", async () => {
  const session = await fixture();
  const other = await prepare();
  const row = await encrypted(session, "privado", "Caderno A");
  intercept(async () => {
    await unlink(session.db);
    await attach(session.db, session.device, other.credentials.vaultId, other.phrase);

    return {
      vaultId: session.credentials.vaultId,
      records: [row],
      hasMore: false,
      nextCursor: "cursor-anterior",
    };
  });

  await expect(receive(session)).rejects.toThrow("vínculo");
  expect(await session.db.count("records")).toBe(0);
  expect((await checkpoint(session.db)).cursor).toBeNull();
  session.db.close();
});

test("a página e o cursor são revertidos quando a gravação do cursor falha", async () => {
  const session = await fixture();
  const record = await encrypted(session, "fonte", "resumo");
  intercept(() => ({
    vaultId: session.credentials.vaultId,
    records: [record],
    hasMore: false,
    nextCursor: "fim",
  }));

  const write = IDBObjectStore.prototype.put;
  const fail = spyOn(IDBObjectStore.prototype, "put").mockImplementation(function (
    this: IDBObjectStore,
    value,
    key,
  ) {
    if (this.name === "meta" && value.key === "sync") {
      throw new DOMException("Falha ao gravar o cursor", "DataError");
    }

    return write.call(this, value, key);
  });

  try {
    await expect(receive(session)).rejects.toThrow("cursor");
    expect(await session.db.count("records")).toBe(0);
    expect((await checkpoint(session.db)).cursor).toBeNull();
  } finally {
    fail.mockRestore();
    session.db.close();
  }
});
