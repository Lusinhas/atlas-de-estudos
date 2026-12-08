import { useEffect, useState } from "react";
import {
  followRecords,
  getNote,
  mergeText,
  saveNote,
  type Texts,
} from "~/features/notebook/local";
import { RecordTooLarge } from "~/features/notebook/sync";
import { signedIn } from "~/ui/session";

interface Target {
  id: string;
  title: string;
  url: string;
  exercise?: boolean;
}

type Notice = { message: string; tone?: "error" };

const unopened: Texts = { text: "", saved: null };

export function useDraft({ id, title, url, exercise }: Target) {
  const kind = exercise ? "exercise" : "lesson";
  const [note, setNote] = useState(unopened);
  const [notice, setNotice] = useState<Notice>();
  const [unavailable, setUnavailable] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!signedIn()) {
      return;
    }

    return followRecords(
      () => getNote(kind, id).catch(() => null),
      (value) => {
        setUnavailable(value === null);

        if (value !== null) {
          setNote((current) => mergeText(current, value));
        }
      },
    );
  }, [id, kind]);

  async function save() {
    const { text, saved } = note;

    if (saved === null || busy) {
      return;
    }

    setBusy(true);

    try {
      await saveNote(kind, id, text, title, url, saved);
      setNote((current) => ({ ...current, saved: text, conflict: false }));
      setNotice({ message: exercise ? "Resposta salva." : "Anotação salva." });
    } catch (error) {
      setNotice({
        message:
          error instanceof RecordTooLarge
            ? error.message
            : "Não foi possível salvar. Tente novamente.",
        tone: "error",
      });
    } finally {
      setBusy(false);
    }
  }

  function write(text: string) {
    setNote((current) => ({ ...current, text }));
    setNotice(undefined);
  }

  return {
    draft: note.saved === null ? null : note.text,
    saved: note.saved ?? "",
    conflict: !!note.conflict,
    notice,
    unavailable,
    busy,
    save,
    write,
    dismiss: () => setNotice(undefined),
  };
}
