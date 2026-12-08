import { useEffect, useState } from "react";
import { getNote, saveNote } from "~/features/notebook/local";
import { Block } from "~/features/practice/layout";
import { Icon, PanelSummary, Toast } from "~/ui/elements";
import { SignIn } from "~/ui/practice";
import { signedIn } from "~/ui/session";
import type { Question } from "./question";

type Notice = { message: string; tone?: "error" };
type Note = ReturnType<typeof useNote>;

interface NotesProps {
  q: Question;
  href: string;
  compact?: boolean;
}

export function Notes({ q, href, compact }: NotesProps) {
  const note = useNote(q, href);

  if (!compact) {
    return (
      <Block title="Minhas anotações">
        <Editor note={note} />
        <Invite href={href} />
      </Block>
    );
  }

  return (
    <details className="pr-panel pr-fold disclosure" data-panel-colors open>
      <PanelSummary className="sheet-head">
        <h2>Minhas anotações</h2>
        <Icon name="down" size={16} />
      </PanelSummary>
      <div className="disclosure-content">
        <Editor note={note} />
        <Invite href={href} />
      </div>
    </details>
  );
}

function useNote(q: Question, href: string) {
  const [text, set] = useState("");
  const [saved, cache] = useState<string | null>(null);
  const [notice, show] = useState<Notice>();
  const [unavailable, block] = useState(false);

  useEffect(() => {
    let active = true;
    const open = (value: string) => {
      if (active) {
        block(false);
        set(value);
        cache(value);
      }
    };

    if (signedIn()) {
      getNote("question", q.id).then(open, () => active && block(true));
    }

    return () => {
      active = false;
    };
  }, [q.id]);

  async function save() {
    try {
      await saveNote("question", q.id, text, noteTitle(q), href);
      cache(text);
      show({ message: "Anotação salva." });
    } catch {
      show({ message: "Não foi possível salvar a anotação.", tone: "error" });
    }
  }

  return { text, set, saved, notice, show, unavailable, save };
}

function noteTitle(q: Question) {
  const exam = `${q.exam.institution.shortName} ${q.exam.year}`;

  return `${exam} · Questão ${q.code ?? q.number}`;
}

function Invite({ href }: { href: string }) {
  return (
    <div className="pr-block-body pr-visitor">
      <p className="pr-invite">Guarde suas anotações desta questão no seu caderno.</p>
      <SignIn path={href} label="Entre para anotar" />
    </div>
  );
}

function Editor({ note }: { note: Note }) {
  const { text, saved, notice } = note;

  return (
    <div className="pr-block-body pr-notes pr-member">
      <textarea
        aria-label="Anotação sobre a questão"
        value={text}
        readOnly={saved === null}
        onChange={(event) => note.set(event.target.value)}
        rows={5}
        placeholder="O que ajudou você a resolver esta questão?"
      />
      <button
        className="button"
        type="button"
        onClick={note.save}
        disabled={saved === null || text === saved}
      >
        <Icon name="save" size={16} />
        Salvar anotação
      </button>
      {note.unavailable && (
        <p className="notice warning" role="status">
          Recarregue a página para abrir a anotação.
        </p>
      )}
      <Toast
        message={notice?.message ?? ""}
        tone={notice?.tone}
        dismiss={() => note.show(undefined)}
      />
    </div>
  );
}
