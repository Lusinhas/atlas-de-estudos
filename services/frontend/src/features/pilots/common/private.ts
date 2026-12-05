import { type EntryRevision, readRevision, writeEntry } from "@atlas/notebook";
import { useCallback, useEffect, useRef, useState } from "react";

export function usePrivate<T extends Record<string, unknown>>(
  collection: "setting" | "essay",
  id: string,
  decode: (value: unknown) => T,
) {
  const [base, revision] = useState<EntryRevision>();
  const [value, edit] = useState<T>(() => decode(null));
  const [failed, fail] = useState(false);
  const sequence = useRef(0);

  const reload = useCallback(() => {
    const token = ++sequence.current;
    readRevision(collection, id).then(
      (saved) => {
        if (token === sequence.current) {
          revision(saved);
          edit(decode(saved.entry?.value));
          fail(false);
        }
      },
      () => {
        if (token === sequence.current) {
          fail(true);
        }
      },
    );
  }, [collection, id, decode]);

  useEffect(() => {
    reload();

    return () => {
      sequence.current++;
    };
  }, [reload]);

  async function save(next: T) {
    if (!base) {
      throw new Error("O caderno ainda não foi carregado.");
    }

    const turn = sequence.current;
    await writeEntry({ collection, recordId: id, value: next }, base.token);
    const latest = await readRevision(collection, id);

    if (turn === sequence.current) {
      revision(latest);
      edit((current) => (current === value ? decode(latest.entry?.value) : current));
    }
  }

  return { value, edit, save, ready: Boolean(base), failed, reload };
}
