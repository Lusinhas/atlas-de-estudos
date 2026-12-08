import { useEffect, useState } from "react";
import { getNote, saveNote } from "~/features/notebook/local";
import { signedIn } from "~/ui/session";

interface Target {
  id: string;
  title: string;
  url: string;
  exercise?: boolean;
}

type Notice = { message: string; tone?: "error" };

export function useDraft({ id, title, url, exercise }: Target) {
  const kind = exercise ? "exercise" : "lesson";
  const [draft, setDraft] = useState<string | null>(null);
  const [saved, setSaved] = useState("");
  const [notice, setNotice] = useState<Notice>();
  const [unavailable, setUnavailable] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;

    if (!signedIn()) {
      return;
    }

    getNote(kind, id)
      .then((value) => {
        if (active) {
          setUnavailable(false);
          setDraft(value);
          setSaved(value);
        }
      })
      .catch(() => {
        if (active) {
          setUnavailable(true);
        }
      });

    return () => {
      active = false;
    };
  }, [id, kind]);

  async function save() {
    if (draft === null || busy) {
      return;
    }

    setBusy(true);

    try {
      await saveNote(kind, id, draft, title, url);
      setSaved(draft);
      setNotice({ message: exercise ? "Resposta salva." : "Anotação salva." });
    } catch {
      setNotice({
        message: "Não foi possível salvar. Tente novamente.",
        tone: "error",
      });
    } finally {
      setBusy(false);
    }
  }

  function write(value: string) {
    setDraft(value);
    setNotice(undefined);
  }

  return {
    draft,
    saved,
    notice,
    unavailable,
    busy,
    save,
    write,
    dismiss: () => setNotice(undefined),
  };
}
