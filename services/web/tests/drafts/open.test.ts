import { expect, mock, test } from "bun:test";

import type { EntryRevision } from "@atlas/notebook";
import { editing, revision, write as storeText } from "./index";

test("a delayed local read preserves typing and the saved version until review", async () => {
  const gate = Promise.withResolvers<EntryRevision>();
  const saved = revision("Primeira versão.");
  const write = mock(storeText);
  const { field, session, view } = editing({ read: () => gate.promise, write });
  const loading = session.open();

  field.value = "Novo parágrafo.";
  session.edit();
  await session.save();
  expect(write).not.toHaveBeenCalled();

  gate.resolve(saved);
  await loading;

  expect(view().phase).toBe("conflict");
  expect(field.value).toBe("Novo parágrafo.");
  expect(session.buffer.saved).toBe("Primeira versão.");

  session.reconcile(true);
  await session.save();

  expect(write).toHaveBeenCalledWith("Primeira versão.\n\nNovo parágrafo.", saved);
  expect(view().dirty).toBe(false);
});

test("loaded content restores into an untouched field and failure leaves typing intact", async () => {
  const read = mock(async () => revision("Versão guardada."));
  const { session, field, view } = editing({ read, write: storeText });

  await session.open();
  expect(field.value).toBe("Versão guardada.");

  const slow = editing({ read, write: storeText });
  slow.field.value = "Antes da hidratação.";
  read.mockRejectedValueOnce(new Error("Unavailable"));
  await slow.session.open();

  expect(slow.view().phase).toBe("error");
  expect(slow.field.value).toBe("Antes da hidratação.");
  expect(view().dirty).toBe(false);

  await slow.session.open();
  expect(slow.view().phase).toBe("conflict");
});
