import { expect, mock, test } from "bun:test";
import { EntryConflict, type EntryRevision } from "@atlas/notebook";
import { editing, revision, write as storeText } from "./index";

test("editing during a save keeps the newer text ready for another save", async () => {
  const gate = Promise.withResolvers<EntryRevision>();
  const write = mock(() => gate.promise);
  const { field, session, view } = editing({ read: async () => revision(), write });

  await session.open();
  field.value = "Versão inicial.";
  session.edit();
  const saving = session.save();

  field.value += " Ainda estou escrevendo.";
  session.edit();
  gate.resolve(revision("Versão inicial."));
  await saving;

  expect(write).toHaveBeenCalledWith("Versão inicial.", revision());
  expect(view()).toMatchObject({ dirty: true, phase: "ready" });
  expect(field.value).toBe("Versão inicial. Ainda estou escrevendo.");
});

test("a newer saved draft requires a decision before it can be replaced", async () => {
  const read = mock(async () => revision("Primeiro."));
  const write = mock(storeText);
  const { session, field, view } = editing({ read, write });

  await session.open();
  field.value = "Minhas mudanças.";
  session.edit();
  write.mockRejectedValueOnce(
    new EntryConflict(revision("Revisão em outro aparelho.")),
  );
  await session.save();

  expect(write).toHaveBeenCalledWith("Minhas mudanças.", revision("Primeiro."));
  expect(field.value).toBe("Minhas mudanças.");
  expect(session.buffer.saved).toBe("Revisão em outro aparelho.");
  expect(view().phase).toBe("conflict");

  session.reconcile(false);
  await session.save();

  expect(write).toHaveBeenCalledWith(
    field.value,
    revision("Revisão em outro aparelho."),
  );
});

test("synchronized edits refresh a clean field and protect a modified one", async () => {
  const read = mock(async () => revision("Antes."));
  const { field, session, view } = editing({ read, write: storeText });

  await session.open();
  read.mockResolvedValueOnce(revision("Enviado de outro aparelho."));
  await session.observe();
  expect(field.value).toBe("Enviado de outro aparelho.");

  field.value = "Texto local.";
  session.edit();
  read.mockResolvedValueOnce(revision("Segunda revisão."));
  await session.observe();

  expect(field.value).toBe("Texto local.");
  expect(view().phase).toBe("conflict");
});

test("an erase cannot overwrite a draft created after the initial empty read", async () => {
  const empty = revision();
  const external = revision("Gravado na outra aba.");
  const write = mock(storeText).mockRejectedValueOnce(new EntryConflict(external));
  const { session, field, view } = editing({ read: async () => empty, write });

  await session.open();
  field.value = " ";
  session.edit();
  await session.save();

  expect(write).toHaveBeenCalledWith(" ", empty);
  expect(view().phase).toBe("conflict");
  expect(session.buffer.saved).toBe("Gravado na outra aba.");
  expect(field.value).toBe(" ");

  session.reconcile(false);
  await session.save();

  expect(write).toHaveBeenCalledWith(" ", external);
});
