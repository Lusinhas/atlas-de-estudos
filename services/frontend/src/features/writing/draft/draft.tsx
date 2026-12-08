import { useState } from "react";
import { Icon, Toast } from "~/ui/elements";
import { SignIn } from "~/ui/practice";
import { useDraft } from "./saving";
import { draftState, stateLabel, stateTones, wordCount } from "./status";

type Notice = { message: string; tone?: "error" };

interface DraftProps {
  id: string;
  title: string;
  path: string;
}

export function Draft({ id, title, path }: DraftProps) {
  const draft = useDraft(id, title);
  const [notice, show] = useState<Notice>();
  const state = draftState(draft);

  async function save() {
    const done = await draft.save();
    show(
      done
        ? { message: "Rascunho salvo." }
        : { message: "Não foi possível salvar o rascunho.", tone: "error" },
    );
  }

  return (
    <section
      className="wr-draft"
      id="rascunho-painel"
      aria-labelledby="rascunho-titulo"
    >
      <header className="wr-draft-head">
        <h2 id="rascunho-titulo">Seu rascunho</h2>
        <p className="meta wr-draft-state" data-tone={stateTones[state]}>
          <span key={state}>{stateLabel(state, draft.at)}</span>
          <span>{wordCount(draft.text)}</span>
        </p>
      </header>
      <label className="wr-draft-field">
        <span className="visually-hidden">Texto da redação</span>
        <textarea
          id="rascunho"
          value={draft.text}
          readOnly={draft.saved === null && !draft.visitor}
          onChange={(event) => draft.change(event.target.value)}
        />
      </label>
      {draft.unavailable && (
        <p className="notice warning" role="status">
          Recarregue a página para abrir o rascunho.
        </p>
      )}
      <footer className="wr-draft-foot pr-visitor">
        <p className="hint">O texto fica só nesta página até você entrar.</p>
        <SignIn path={path} label="Entre para salvar seu rascunho" />
      </footer>
      <footer className="wr-draft-foot pr-member">
        <p className="hint">Salvo automaticamente no seu caderno.</p>
        <button
          type="button"
          className="button primary"
          disabled={draft.saved === null}
          aria-busy={draft.saving || undefined}
          onClick={save}
        >
          <Icon name="save" size={16} />
          Salvar rascunho
        </button>
      </footer>
      <Toast
        message={notice?.message ?? ""}
        tone={notice?.tone}
        dismiss={() => show(undefined)}
      />
    </section>
  );
}
