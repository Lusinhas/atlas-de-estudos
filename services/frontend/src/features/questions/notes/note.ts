import { useEffect, useState } from "react";
import type { Question } from "~/features/questions/reader";
import { followRecords, getNote, saveNote } from "~/features/sync/local";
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
      await storeNote(q, href, draft);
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

export async function storeNote(q: Question, href: string, draft: Draft) {
  const base = draft.saved ?? undefined;

  await saveNote("question", q.id, draft.text, noteTitle(q), href, base);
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
