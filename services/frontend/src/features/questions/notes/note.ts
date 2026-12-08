import { useEffect, useState } from "react";
import { followRecords, getNote, saveNote } from "~/features/notebook/local";
import type { Question } from "~/features/questions/reader";
import { signedIn } from "~/ui/session";

type Notice = { message: string; tone?: "error" };

interface Draft {
  text: string;
  saved: string | null;
}

export type Note = ReturnType<typeof useNote>;

export function useNote(q: Question, href: string) {
  const [draft, setDraft] = useState<Draft>({ text: "", saved: null });
  const [notice, show] = useState<Notice>();
  const [unavailable, block] = useState(false);

  useEffect(() => {
    if (!signedIn()) {
      return;
    }

    return followRecords(
      () => storedNote(q.id),
      (value) => {
        block(value === undefined);

        if (value !== undefined) {
          setDraft((current) => adopt(current, value));
        }
      },
    );
  }, [q.id]);

  async function save() {
    const { text } = draft;

    try {
      await saveNote("question", q.id, text, noteTitle(q), href);
      setDraft((current) => ({ ...current, saved: text }));
      show({ message: "Anotação salva." });
    } catch {
      show({ message: "Não foi possível salvar a anotação.", tone: "error" });
    }
  }

  return {
    ...draft,
    loading: draft.saved === null && !unavailable,
    set: (text: string) => setDraft((current) => ({ ...current, text })),
    notice,
    show,
    unavailable,
    save,
  };
}

function adopt(current: Draft, value: string): Draft {
  const untouched = current.saved === null || current.text === current.saved;

  return { saved: value, text: untouched ? value : current.text };
}

async function storedNote(id: string) {
  try {
    return await getNote("question", id);
  } catch {
    return undefined;
  }
}

function noteTitle(q: Question) {
  const exam = `${q.exam.institution.shortName} ${q.exam.year}`;

  return `${exam} · Questão ${q.code ?? q.number}`;
}
