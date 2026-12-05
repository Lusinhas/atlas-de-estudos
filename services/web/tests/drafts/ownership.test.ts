import { expect, mock, test } from "bun:test";
import { EntryConflict } from "@atlas/notebook";

import { editing, revision } from "./index";

test("uma troca de caderno não abre a revisão de outro proprietário para fusão", async () => {
  const original = { ...revision(), owner: "A" };
  const other = { ...revision("Texto do novo caderno."), owner: "B" };
  const read = mock(async () => original);
  const write = mock(async () => ({
    ...revision("Texto do primeiro caderno."),
    owner: "A",
  }));
  const { field, session, view } = editing({ read, write });

  await session.open();
  field.value = "Texto do primeiro caderno.";
  session.edit();
  read.mockResolvedValueOnce(other);
  await session.observe();

  expect(view()).toMatchObject({ dirty: true, phase: "ready" });
  expect(view().message).toContain("O caderno ativo mudou");
  expect(session.buffer.saved).toBe("");
  expect(field.value).toBe("Texto do primeiro caderno.");

  write.mockRejectedValueOnce(new EntryConflict(other));
  await session.save();
  expect(write).toHaveBeenCalledWith(field.value, original);
  expect(view().phase).toBe("ready");
  expect(session.buffer.saved).toBe("");

  await session.save();
  expect(write).toHaveBeenLastCalledWith(field.value, original);
  expect(view()).toMatchObject({ dirty: false, phase: "ready" });
});
