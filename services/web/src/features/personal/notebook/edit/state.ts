import { type FormEvent, useState } from "react";
import { type Entry, isObject, removePrivate, savePrivate } from "../../state";

export type Draft = { title: string; text: string; snapshot: Entry };

export function useNoteEditor(entry: Entry) {
  const [draft, setDraft] = useState<Draft>();
  const [removing, setRemoving] = useState<Entry>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function edit() {
    const value = isObject(entry.value) ? entry.value : {};
    setDraft({
      title: typeof value.title === "string" ? value.title : "",
      text: typeof value.text === "string" ? value.text : "",
      snapshot: entry,
    });
    setRemoving(undefined);
    setError("");
  }

  async function commit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft) {
      return;
    }

    const title = draft.title.trim();
    const text = draft.text.trim();
    if (!title || !text) {
      return;
    }

    const { snapshot } = draft;
    await perform(async () => {
      const previous = isObject(snapshot.value) ? snapshot.value : {};
      await savePrivate(
        "note",
        snapshot.recordId,
        { ...previous, title, text },
        snapshot.owner,
        snapshot,
      );
      setDraft(undefined);
    });
  }

  async function remove() {
    if (!removing) {
      return;
    }

    await perform(async () => {
      await removePrivate("note", removing.recordId, removing.owner, removing);
      setRemoving(undefined);
    });
  }

  async function perform(action: () => Promise<void>) {
    setBusy(true);
    setError("");

    try {
      await action();
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Não foi possível atualizar a anotação.",
      );
    } finally {
      setBusy(false);
    }
  }

  return { draft, setDraft, removing, setRemoving, error, busy, edit, commit, remove };
}
