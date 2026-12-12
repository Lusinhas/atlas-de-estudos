import { useEffect, useState } from "react";
import { useSyncStatus } from "~/features/sync/status";
import {
  ConflictNotice,
  CopyView,
  noticeShown,
  useNewCopy,
} from "~/features/writing/copy";
import { Icon, Toast } from "~/ui/elements";
import { SignIn } from "~/ui/practice";
import { useDraft } from "./saving";
import { draftState, stateLabel, stateTones, wordCount } from "./status";

type Notice = { message: string; tone?: "error" | "info" };

interface DraftProps {
  id: string;
  title: string;
  path: string;
  copy: string | null;
  showCopy: (id: string | null) => void;
}

export function Draft({ id, title, path, copy: requested, showCopy }: DraftProps) {
  const draft = useDraft(id, title);
  const [notice, show] = useState<Notice>();
  const state = draftState(draft);
  const offline = useSyncStatus().phase === "offline";
  const copy = useNewCopy(id);
  const [opened, setOpened] = useState<string>();

  useEffect(() => {
    if (copy) {
      show({ message: "Este rascunho mudou em outro aparelho.", tone: "info" });
    }
  }, [copy]);

  function open(copyId: string) {
    setOpened(copyId);
    showCopy(copyId);
  }

  function restore(text: string) {
    draft.change(text);
    show({ message: "Texto da cópia restaurado no rascunho." });
  }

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
      <header className="sheet-head">
        <h2 id="rascunho-titulo" tabIndex={-1}>
          Seu rascunho
        </h2>
        <p className="meta wr-draft-state" data-tone={stateTones[state]}>
          <span key={state}>{stateLabel(state, draft.at, offline)}</span>
          <span>{wordCount(draft.text)}</span>
        </p>
      </header>
      <CopyView
        id={id}
        requested={requested}
        path={path}
        notice={<ConflictNotice copy={copy} path={path} open={open} />}
        warned={noticeShown(copy, opened, !!draft.conflict)}
        restore={restore}
        close={() => showCopy(null)}
      />
      <label className="wr-draft-field">
        <span className="visually-hidden">Texto da redação</span>
        <textarea
          className="ruled-paper"
          id="rascunho"
          value={draft.text}
          readOnly={draft.saved === null && !draft.visitor}
          onChange={(event) => draft.change(event.target.value)}
        />
      </label>
      {draft.problem && (
        <p className="notice danger" role="alert">
          {draft.problem}
        </p>
      )}
      {draft.unavailable && (
        <p className="notice warning" role="status">
          Recarregue a página para abrir o rascunho.
        </p>
      )}
      <footer className="wr-draft-foot pr-visitor">
        <p className="hint">O texto fica só nesta página até você entrar.</p>
        <SignIn path={path} label="Entrar para salvar o rascunho" />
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
