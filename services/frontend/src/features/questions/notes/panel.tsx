import { Block } from "~/features/practice/layout";
import type { Question } from "~/features/questions/reader";
import { Icon, PanelSummary, Toast } from "~/ui/elements";
import { SignIn } from "~/ui/practice";
import { type Note, useNote } from "./note";

interface NotesProps {
  q: Question;
  href: string;
  compact?: boolean;
}

const prompts = {
  loading: "Consultando o seu caderno…",
  ready: "O que ajudou você a resolver esta questão?",
};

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

function Editor({ note }: { note: Note }) {
  const { text, saved, notice, loading } = note;

  return (
    <div className="pr-block-body pr-notes pr-member">
      <textarea
        className="ruled-paper"
        aria-label="Anotação sobre a questão"
        aria-busy={loading || undefined}
        value={text}
        readOnly={saved === null}
        onChange={(event) => note.set(event.target.value)}
        rows={5}
        placeholder={loading ? prompts.loading : prompts.ready}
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

function Invite({ href }: { href: string }) {
  return (
    <div className="pr-block-body pr-visitor">
      <p className="pr-invite">Guarde suas anotações desta questão no seu caderno.</p>
      <SignIn path={href} label="Entrar para anotar" />
    </div>
  );
}
