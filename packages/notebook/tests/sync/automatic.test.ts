import { expect, test } from "bun:test";
import { mountNotebook, removeEntry, writeEntry } from "../../src";
import { create, disconnect, vault } from "../../src/app/client";
import { intercept } from "../support";
import { VaultServer } from "../support/server";

test("sincroniza ao editar, voltar à janela e recuperar a conexão", async () => {
  const server = new VaultServer();
  const windowEvents = new EventTarget();
  const previous = Object.getOwnPropertyDescriptor(globalThis, "window");
  intercept((request) => server.handle(request));
  Object.defineProperty(globalThis, "window", {
    value: windowEvents,
    configurable: true,
  });

  const stop = mountNotebook();

  try {
    await create("Sala");
    const initial = server.received;
    await writeEntry({
      collection: "note",
      recordId: "texto",
      value: "Pessoal",
    });
    await until(() => server.received >= initial + 2);

    for (const event of ["focus", "online"]) {
      const previousCount = server.received;

      windowEvents.dispatchEvent(new Event(event));
      await until(() => server.received > previousCount);
    }

    expect(vault.read().lastSyncAt).toBeString();
  } finally {
    stop();
    await disconnect();
    await removeEntry("note", "texto");

    if (previous) {
      Object.defineProperty(globalThis, "window", previous);
    } else {
      Reflect.deleteProperty(globalThis, "window");
    }
  }
});

async function until(condition: () => boolean) {
  const deadline = Date.now() + 2500;

  while (!condition()) {
    if (Date.now() >= deadline) {
      throw new Error("A sincronização automática não ocorreu.");
    }

    await Bun.sleep(15);
  }
}
